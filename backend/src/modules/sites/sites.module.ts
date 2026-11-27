import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module';
import { PublicSitesService } from './application/public-sites.service';
import { SiteMediaService } from './application/site-media.service';
import { SiteUrls } from './application/site-urls';
import { SitesService } from './application/sites.service';
import { PublicSitesController } from './http/public-sites.controller';
import { SitesController } from './http/sites.controller';

/** Invitation sites: the owner's editor API, photos, and the guest-facing reads. */
@Module({
  imports: [StorageModule],
  controllers: [SitesController, PublicSitesController],
  providers: [SitesService, SiteMediaService, PublicSitesService, SiteUrls],
  exports: [SitesService, PublicSitesService, SiteUrls],
})
export class SitesModule {}
