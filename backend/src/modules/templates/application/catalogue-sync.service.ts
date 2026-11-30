import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { AppConfig } from '../../../config/config.module';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { syncCatalogue } from './catalogue-sync';

/**
 * Syncs the template catalogue (and creates the activation plan if missing)
 * on every API start, so a deploy that adds or changes templates needs no
 * manual re-seed. See `syncCatalogue` for exactly what it touches.
 */
@Injectable()
export class CatalogueSyncService implements OnApplicationBootstrap {
  private readonly logger = new Logger(CatalogueSyncService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const result = await syncCatalogue(this.prisma, {
      key: this.config.get('ACTIVATION_PLAN_KEY'),
      initialPriceMinor: BigInt(this.config.get('ACTIVATION_PLAN_INITIAL_PRICE_MINOR')),
    });
    this.logger.log(
      `Catalogue synced: ${result.templates} templates` +
        (result.retired ? `, ${result.retired} retired` : '') +
        (result.planCreated ? ', activation plan created' : '') +
        (result.testPlanCreated ? ', payment-test plan created' : ''),
    );
  }
}
