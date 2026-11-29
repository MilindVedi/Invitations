/**
 * Seeds what the app needs to work: the activation plan and the template
 * catalogue. The API does the same on every start (CatalogueSyncService), so
 * this is only needed for a database no API has started against yet.
 *
 *   npm run seed
 */
import { PrismaClient } from '@prisma/client';
import { syncCatalogue } from '../src/modules/templates/application/catalogue-sync';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const result = await syncCatalogue(prisma, {
    key: process.env.ACTIVATION_PLAN_KEY ?? 'LIFETIME',
    initialPriceMinor: BigInt(process.env.ACTIVATION_PLAN_INITIAL_PRICE_MINOR ?? '19900'),
  });
  console.log(
    `${result.templates} templates synced, ${result.retired} retired` + (result.planCreated ? ', activation plan created' : ''),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
