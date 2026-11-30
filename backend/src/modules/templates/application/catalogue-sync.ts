import { Prisma, type PrismaClient } from '@prisma/client';
import { parseContent } from '../../sites/domain/content';
import { PAYMENT_TEST_AMOUNT_MINOR, PAYMENT_TEST_PLAN_KEY } from '../../billing/domain/plans';
import { templateCatalogue } from '../domain/catalogue';

type Db = Pick<PrismaClient, 'template' | 'plan'>;

export interface SyncResult {
  templates: number;
  retired: number;
  planCreated: boolean;
  testPlanCreated: boolean;
}

/**
 * Brings the database in line with the code: every template in
 * `domain/catalogue.ts` is upserted (name, sections, default content, order),
 * templates no longer listed are retired (isActive=false, rows kept so
 * existing sites keep rendering), and the activation plan is created if it
 * does not exist yet, as is the admin's ₹1 payment-test plan.
 *
 * Idempotent and safe to run concurrently — it runs on every API start
 * (CatalogueSyncService) and from `npm run seed`. It never changes the price
 * of an existing plan: that belongs to the admin panel (/admin/pricing).
 */
export async function syncCatalogue(
  db: Db,
  plan: { key: string; initialPriceMinor: bigint },
): Promise<SyncResult> {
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
    await ignoreRace(() =>
      db.template.upsert({ where: { key: template.key }, create: { key: template.key, ...data }, update: data }),
    );
  }

  const retired = await db.template.updateMany({
    where: { key: { notIn: catalogue.map((t) => t.key) }, isActive: true },
    data: { isActive: false },
  });

  const existingPlan = await db.plan.findUnique({ where: { key: plan.key }, select: { id: true } });
  if (!existingPlan) {
    await ignoreRace(() =>
      db.plan.create({
        data: {
          key: plan.key,
          name: 'Lifetime activation',
          description: 'One-time payment. Your invitation stays live for good — no recurring charges.',
          amountMinor: plan.initialPriceMinor,
          currency: 'INR',
        },
      }),
    );
  }

  const testPlan = await db.plan.findUnique({ where: { key: PAYMENT_TEST_PLAN_KEY }, select: { id: true } });
  if (!testPlan) {
    await ignoreRace(() =>
      db.plan.create({
        data: {
          key: PAYMENT_TEST_PLAN_KEY,
          name: 'Payment test',
          description: 'Admin-only ₹1 payment through the live checkout. Activates nothing.',
          amountMinor: PAYMENT_TEST_AMOUNT_MINOR,
          currency: 'INR',
        },
      }),
    );
  }

  return { templates: catalogue.length, retired: retired.count, planCreated: !existingPlan, testPlanCreated: !testPlan };
}

/** Two instances starting together both try to create the same row; the loser's unique violation is harmless. */
async function ignoreRace(run: () => Promise<unknown>): Promise<void> {
  try {
    await run();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return;
    throw error;
  }
}
