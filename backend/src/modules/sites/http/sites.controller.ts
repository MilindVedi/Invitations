import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../identity/application/auth.service';
import { SiteMediaService, type MediaView } from '../application/site-media.service';
import { SitesService, type SiteDetail, type SiteView, type SlugCheck } from '../application/sites.service';
import { CreateSiteDto, UpdateSiteDto } from './dto/site.dto';

/** Hard ceiling for the multipart parser; the service enforces MAX_IMAGE_UPLOAD_SIZE_MB below it. */
const MULTIPART_CEILING_BYTES = 25 * 1024 * 1024;

/** The owner's dashboard API. Every route requires sign-in (the global guard). */
@ApiTags('sites')
@ApiBearerAuth()
@Controller('sites')
export class SitesController {
  constructor(
    private readonly sites: SitesService,
    private readonly media: SiteMediaService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'My sites' })
  list(@CurrentUser() user: AuthenticatedUser): Promise<SiteView[]> {
    return this.sites.listMine(user.id);
  }

  @Post()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Create a site from a template' })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateSiteDto): Promise<SiteDetail> {
    return this.sites.create(user.id, dto);
  }

  @Get('slug-check')
  @ApiOperation({ summary: 'Is this address valid and free?' })
  checkSlug(@Query('slug') slug = '', @Query('siteId') siteId?: string): Promise<SlugCheck> {
    return this.sites.checkSlug(slug, siteId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'One site, with its draft content' })
  get(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string): Promise<SiteDetail> {
    return this.sites.get(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Save the draft (title, address, design, content)' })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSiteDto,
  ): Promise<SiteDetail> {
    return this.sites.update(user.id, id, dto);
  }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Publish the draft — the first publish starts the free trial' })
  publish(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string): Promise<SiteDetail> {
    return this.sites.publish(user.id, id);
  }

  @Post(':id/unpublish')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Take the site offline' })
  unpublish(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string): Promise<SiteDetail> {
    return this.sites.unpublish(user.id, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a site (soft: kept and recoverable; photos moved out of public reach)' })
  async remove(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.sites.remove(user.id, id);
    await this.media.archiveAllForSite(id, user.id);
  }

  // --- photos ---------------------------------------------------------------

  @Get(':id/media')
  @ApiOperation({ summary: "The site's photos" })
  listMedia(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string): Promise<MediaView[]> {
    return this.media.list(user.id, id);
  }

  @Post(':id/media')
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a photo (field name: file)' })
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MULTIPART_CEILING_BYTES, files: 1 } }),
  )
  uploadMedia(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File | undefined,
  ): Promise<MediaView> {
    return this.media.upload(user.id, id, file);
  }

  @Delete(':id/media/:mediaId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a photo' })
  removeMedia(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
  ): Promise<void> {
    return this.media.remove(user.id, id, mediaId);
  }
}
