import { Injectable } from '@nestjs/common';
import { AppConfig } from '../../../config/config.module';

/** Builds the addresses a site is reached at. One place, so emails, API and dashboard agree. */
@Injectable()
export class SiteUrls {
  constructor(private readonly config: AppConfig) {}

  /** The guest-facing address, from PUBLISHED_SITE_URL_PATTERN. */
  publicUrl(slug: string): string {
    return this.config.get('PUBLISHED_SITE_URL_PATTERN').replace('{slug}', slug);
  }

  /** The owner's list of invitations. */
  dashboardHomeUrl(): string {
    return `${this.config.get('APP_URL')}/dashboard`;
  }

  /** The owner's editor for a site in the web app. */
  dashboardUrl(siteId: string): string {
    return `${this.config.get('APP_URL')}/dashboard/sites/${siteId}`;
  }

  /** Where "Activate now" in an email lands. */
  activateUrl(siteId: string): string {
    return `${this.dashboardUrl(siteId)}?activate=1`;
  }
}
