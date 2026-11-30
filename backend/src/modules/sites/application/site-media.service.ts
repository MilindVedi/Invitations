import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import { AuditActor, type SiteMedia } from '@prisma/client';
import { AppConfig } from '../../../config/config.module';
import { AuditService } from '../../../shared/audit/audit.service';
import { activity } from '../../../shared/logging/activity';
import { errorSummary } from '../../../shared/logging/safe-fields';
import { redactSecrets } from '../../../shared/logging/redact';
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
    private readonly audit: AuditService,
  ) {}

  async upload(userId: string, siteId: string, file: Express.Multer.File | undefined): Promise<MediaView> {
    const site = await this.sites.findOwnedOrThrow(userId, siteId);

    if (!file?.buffer?.length) throw new BadRequestException('Choose a photo to upload.');

    const maxBytes = this.config.get('MAX_IMAGE_UPLOAD_SIZE_MB') * 1024 * 1024;
    if (file.size > maxBytes) {
      activity(this.logger, 'media.upload_refused', { siteId: site.id, userId, reason: 'too large', sizeBytes: file.size }, 'warn');
      throw new PayloadTooLargeException(`Photos can be at most ${this.config.get('MAX_IMAGE_UPLOAD_SIZE_MB')} MB.`);
    }

    const kind = sniffImage(file.buffer);
    if (!kind) {
      activity(
        this.logger,
        'media.upload_refused',
        { siteId: site.id, userId, reason: looksLikeHeic(file.buffer) ? 'heic' : 'unsupported type', sizeBytes: file.size },
        'warn',
      );
      throw new BadRequestException(
        looksLikeHeic(file.buffer)
          ? 'HEIC photos are not supported by most browsers. Please upload a JPEG or PNG.'
          : 'Upload a JPEG, PNG, WebP or GIF image.',
      );
    }

    const count = await this.prisma.siteMedia.count({ where: { siteId: site.id, deletedAt: null } });
    if (count >= this.config.get('MAX_MEDIA_PER_SITE')) {
      activity(this.logger, 'media.upload_refused', { siteId: site.id, userId, reason: 'photo limit reached', count }, 'warn');
      throw new ConflictException(
        `A site can hold up to ${this.config.get('MAX_MEDIA_PER_SITE')} photos. Remove one to add another.`,
      );
    }

    let stored: Awaited<ReturnType<StorageService['upload']>>;
    try {
      stored = await this.storage.upload({
        content: file.buffer,
        // The extension comes from the sniffed type, not the uploader's filename.
        originalFilename: `photo${kind.extension}`,
        mimeType: kind.mimeType,
        visibility: 'PUBLIC',
        keyPrefix: `sites/${site.id}`,
      });
    } catch (cause) {
      activity(
        this.logger,
        'media.upload_failed',
        { siteId: site.id, userId, sizeBytes: file.size, mimeType: kind.mimeType, error: errorSummary(cause, redactSecrets) },
        'error',
      );
      throw cause;
    }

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

    activity(this.logger, 'media.uploaded', {
      siteId: site.id,
      userId,
      mediaId: media.id,
      sizeBytes: media.sizeBytes,
      mimeType: media.mimeType,
    });
    return this.toView(media);
  }

  async list(userId: string, siteId: string): Promise<MediaView[]> {
    await this.sites.findOwnedOrThrow(userId, siteId);
    const rows = await this.prisma.siteMedia.findMany({ where: { siteId, deletedAt: null }, orderBy: { createdAt: 'asc' } });
    return Promise.all(rows.map((row) => this.toView(row)));
  }

  /**
   * Removes a photo from the site. Nothing is destroyed: the file moves to the
   * private bucket (so its public link stops working) and the row is
   * soft-deleted. Content that still refers to it simply stops showing it —
   * templates skip ids with no URL — so no content rewrite is needed.
   */
  async remove(userId: string, siteId: string, mediaId: string): Promise<void> {
    await this.sites.findOwnedOrThrow(userId, siteId);
    const media = await this.prisma.siteMedia.findFirst({ where: { id: mediaId, siteId, deletedAt: null } });
    if (!media) throw new NotFoundException('Photo not found');
    await this.archive(media, { actor: AuditActor.USER, actorUserId: userId, reason: 'photo removed' });
    activity(this.logger, 'media.removed', { siteId, userId, mediaId: media.id });
  }

  /** Every live photo of a site, archived — when the site itself is deleted. */
  async archiveAllForSite(siteId: string, actorUserId: string): Promise<void> {
    const rows = await this.prisma.siteMedia.findMany({ where: { siteId, deletedAt: null } });
    for (const row of rows) {
      await this.archive(row, { actor: AuditActor.USER, actorUserId, reason: 'site deleted' });
    }
    if (rows.length > 0) activity(this.logger, 'media.archived_with_site', { siteId, userId: actorUserId, count: rows.length });
  }

  /**
   * Moves the bytes out of the public bucket, then marks the row deleted with
   * its new location, recording both in the audit log. If storage fails the
   * row is still soft-deleted (the owner asked for it gone) and the file stays
   * where it was — logged loudly, never lost.
   */
  private async archive(
    row: SiteMedia,
    by: { actor: AuditActor; actorUserId: string; reason: string },
  ): Promise<void> {
    const from = objectRefOf(row);
    let to: { bucket: string; objectKey: string } | null = null;
    try {
      to = await this.storage.archive(from, row.originalFilename, `trash/sites/${row.siteId}`);
    } catch (cause) {
      activity(
        this.logger,
        'media.archive_failed',
        { siteId: row.siteId, mediaId: row.id, bucket: row.bucket, error: errorSummary(cause, redactSecrets) },
        'error',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.siteMedia.update({
        where: { id: row.id },
        data: { deletedAt: new Date(), ...(to ? { bucket: to.bucket, objectKey: to.objectKey } : {}) },
      });
      await this.audit.record(
        {
          actor: by.actor,
          actorUserId: by.actorUserId,
          action: 'media.deleted',
          entityType: 'site_media',
          entityId: row.id,
          data: {
            siteId: row.siteId,
            reason: by.reason,
            from: `${from.bucket}/${from.objectKey}`,
            archivedTo: to ? `${to.bucket}/${to.objectKey}` : null,
            sizeBytes: row.sizeBytes,
            checksumSha256: row.checksumSha256,
          },
        },
        tx,
      );
    });
  }

  /** id → URL for the given media of one site. Missing ids are simply absent. */
  async urlMap(siteId: string, ids: string[]): Promise<Record<string, string>> {
    if (ids.length === 0) return {};
    const rows = await this.prisma.siteMedia.findMany({ where: { siteId, id: { in: ids }, deletedAt: null } });
    const entries = await Promise.all(
      rows.map(async (row) => [row.id, await this.storage.getSignedDownloadUrl(objectRefOf(row), { disposition: 'inline' })] as const),
    );
    return Object.fromEntries(entries);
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
