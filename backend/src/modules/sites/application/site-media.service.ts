import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import type { SiteMedia } from '@prisma/client';
import { AppConfig } from '../../../config/config.module';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { StorageService } from '../../storage/application/storage.service';
import { objectRefOf } from '../../storage/domain/storage-provider.port';
import { SitesService } from './sites.service';

export interface MediaView {
  id: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: Date;
}

/**
 * The formats browsers display, recognised by their leading bytes — never by
 * the filename or the Content-Type the client claims, both of which are just
 * strings the uploader chose. HEIC (iPhone default) is refused with a clear
 * message: most browsers cannot show it, so the web app converts it first.
 */
function sniffImage(bytes: Buffer): { mimeType: string; extension: string } | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mimeType: 'image/jpeg', extension: '.jpg' };
  }
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { mimeType: 'image/png', extension: '.png' };
  }
  if (bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
    return { mimeType: 'image/webp', extension: '.webp' };
  }
  if (bytes.length >= 6 && /^GIF8[79]a$/.test(bytes.toString('ascii', 0, 6))) {
    return { mimeType: 'image/gif', extension: '.gif' };
  }
  return null;
}

function looksLikeHeic(bytes: Buffer): boolean {
  return bytes.length >= 12 && bytes.toString('ascii', 4, 8) === 'ftyp' && /^(heic|heix|hevc|mif1|msf1)$/.test(bytes.toString('ascii', 8, 12));
}

/**
 * Photos for a site. Stored in the PUBLIC bucket: a published invitation is a
 * public page, and its images must be cacheable by browsers and the CDN — a
 * signed URL would expire for no reason. Keys are unguessable UUIDs under
 * `sites/<siteId>/`. Trade-off (docs/03-data-model.md): a guest holding an
 * image's exact link can still open it after the site locks.
 */
@Injectable()
export class SiteMediaService {
  private readonly logger = new Logger(SiteMediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly sites: SitesService,
    private readonly config: AppConfig,
  ) {}

  async upload(userId: string, siteId: string, file: Express.Multer.File | undefined): Promise<MediaView> {
    const site = await this.sites.findOwnedOrThrow(userId, siteId);

    if (!file?.buffer?.length) throw new BadRequestException('Choose a photo to upload.');

    const maxBytes = this.config.get('MAX_IMAGE_UPLOAD_SIZE_MB') * 1024 * 1024;
    if (file.size > maxBytes) {
      throw new PayloadTooLargeException(`Photos can be at most ${this.config.get('MAX_IMAGE_UPLOAD_SIZE_MB')} MB.`);
    }

    const kind = sniffImage(file.buffer);
    if (!kind) {
      throw new BadRequestException(
        looksLikeHeic(file.buffer)
          ? 'HEIC photos are not supported by most browsers. Please upload a JPEG or PNG.'
          : 'Upload a JPEG, PNG, WebP or GIF image.',
      );
    }

    const count = await this.prisma.siteMedia.count({ where: { siteId: site.id } });
    if (count >= this.config.get('MAX_MEDIA_PER_SITE')) {
      throw new ConflictException(
        `A site can hold up to ${this.config.get('MAX_MEDIA_PER_SITE')} photos. Remove one to add another.`,
      );
    }

    const stored = await this.storage.upload({
      content: file.buffer,
      // The extension comes from the sniffed type, not the uploader's filename.
      originalFilename: `photo${kind.extension}`,
      mimeType: kind.mimeType,
      visibility: 'PUBLIC',
      keyPrefix: `sites/${site.id}`,
    });

    const media = await this.prisma.siteMedia.create({
      data: {
        siteId: site.id,
        storageProvider: stored.provider,
        bucket: stored.bucket,
        objectKey: stored.objectKey,
        mimeType: kind.mimeType,
        sizeBytes: stored.sizeBytes,
        checksumSha256: stored.checksumSha256,
        originalFilename: (file.originalname || 'photo').slice(0, 255),
      },
    });

    return this.toView(media);
  }

  async list(userId: string, siteId: string): Promise<MediaView[]> {
    await this.sites.findOwnedOrThrow(userId, siteId);
    const rows = await this.prisma.siteMedia.findMany({ where: { siteId }, orderBy: { createdAt: 'asc' } });
    return Promise.all(rows.map((row) => this.toView(row)));
  }

  /**
   * Removes a photo and its bytes. Content that still refers to it simply stops
   * showing it — templates skip ids with no URL — so no content rewrite is needed.
   */
  async remove(userId: string, siteId: string, mediaId: string): Promise<void> {
    await this.sites.findOwnedOrThrow(userId, siteId);
    const media = await this.prisma.siteMedia.findFirst({ where: { id: mediaId, siteId } });
    if (!media) throw new NotFoundException('Photo not found');

    await this.prisma.siteMedia.delete({ where: { id: media.id } });
    await this.deleteBytes([media]);
  }

  /** id → URL for the given media of one site. Missing ids are simply absent. */
  async urlMap(siteId: string, ids: string[]): Promise<Record<string, string>> {
    if (ids.length === 0) return {};
    const rows = await this.prisma.siteMedia.findMany({ where: { siteId, id: { in: ids } } });
    const entries = await Promise.all(
      rows.map(async (row) => [row.id, await this.storage.getSignedDownloadUrl(objectRefOf(row), { disposition: 'inline' })] as const),
    );
    return Object.fromEntries(entries);
  }

  /** Best effort: a storage hiccup must not fail a delete the database already committed. */
  async deleteBytes(rows: Pick<SiteMedia, 'storageProvider' | 'bucket' | 'objectKey'>[]): Promise<void> {
    for (const row of rows) {
      try {
        await this.storage.delete(objectRefOf(row));
      } catch (cause) {
        this.logger.error(
          `Could not delete ${row.bucket}/${row.objectKey}: ${cause instanceof Error ? cause.message : String(cause)}`,
        );
      }
    }
  }

  private async toView(media: SiteMedia): Promise<MediaView> {
    return {
      id: media.id,
      url: await this.storage.getSignedDownloadUrl(objectRefOf(media), { disposition: 'inline' }),
      mimeType: media.mimeType,
      sizeBytes: media.sizeBytes,
      createdAt: media.createdAt,
    };
  }
}
