/**
 * Seeds what the app needs to work: the activation plan and the template
 * catalogue. Idempotent — upserts by key — so it is safe to re-run after
 * editing src/modules/templates/domain/catalogue.ts, including in production.
 *
 *   npm run db:seed
 */
import { Prisma, PrismaClient } from '@prisma/client';
import { parseContent } from '../src/modules/sites/domain/content';
import { templateCatalogue } from '../src/modules/templates/domain/catalogue';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const planKey = process.env.ACTIVATION_PLAN_KEY ?? 'LIFETIME';
  const price = BigInt(process.env.SEED_ACTIVATION_PRICE_MINOR ?? '49900');

  // The price is only set when the plan is first created: re-seeding must not
  // silently overwrite a price changed directly in the database.
  const plan = await prisma.plan.upsert({
    where: { key: planKey },
    create: {
      key: planKey,
      name: 'Lifetime activation',
      description: 'One-time payment. Your invitation stays live for good — no recurring charges.',
      amountMinor: price,
      currency: 'INR',
    },
    update: {},
  });
  console.log(`plan ${plan.key}: ${plan.amountMinor} ${plan.currency} (minor units)`);

  const catalogue = templateCatalogue();
  for (const template of catalogue) {
    const parsed = parseContent(template.defaultContent);
    if (!parsed.ok) throw new Error(`Template ${template.key} has invalid default content:\n${parsed.issues.join('\n')}`);

    const data = {
      occasion: template.occasion,
      name: template.name,
      description: template.description,
      sections: template.sections as Prisma.InputJsonValue,
      defaultContent: parsed.content as Prisma.InputJsonValue,
      sortOrder: template.sortOrder,
      isActive: true,
    };
    await prisma.template.upsert({ where: { key: template.key }, create: { key: template.key, ...data }, update: data });
    console.log(`template ${template.key}`);
  }

  // Templates dropped from the catalogue stop being offered. Their rows stay, so
  // existing sites keep their template (the web renders retired keys through an alias).
  const retired = await prisma.template.updateMany({
    where: { key: { notIn: catalogue.map((t) => t.key) }, isActive: true },
    data: { isActive: false },
  });
  if (retired.count) console.log(`retired ${retired.count} template(s) no longer in the catalogue`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
