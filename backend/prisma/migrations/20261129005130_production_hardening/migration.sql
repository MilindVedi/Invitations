-- Production hardening, after a review against JSMF:
--   * nothing is ever hard-deleted: soft-delete columns, RESTRICT instead of
--     CASCADE on every foreign key, and a trigger that refuses DELETE on every
--     table holding user data or money (see the end of this file);
--   * an append-only audit log;
--   * orders carry their own price breakdown and buyer snapshot, a review flag,
--     and the site records which order activated it;
--   * the database enforces its own invariants (CHECK constraints), and the
--     sweeps use partial indexes that cover only the rows still waiting.

-- CreateEnum
CREATE TYPE "RefundStatus" AS ENUM ('PENDING', 'PROCESSED', 'FAILED');

-- CreateEnum
CREATE TYPE "AuditActor" AS ENUM ('USER', 'SYSTEM', 'PROVIDER', 'GUEST');

-- DropForeignKey
ALTER TABLE "oauth_accounts" DROP CONSTRAINT "oauth_accounts_user_id_fkey";

-- DropForeignKey
ALTER TABLE "orders" DROP CONSTRAINT "orders_site_id_fkey";

-- DropForeignKey
ALTER TABLE "refresh_tokens" DROP CONSTRAINT "refresh_tokens_user_id_fkey";

-- DropForeignKey
ALTER TABLE "rsvps" DROP CONSTRAINT "rsvps_site_id_fkey";

-- DropForeignKey
ALTER TABLE "site_daily_visits" DROP CONSTRAINT "site_daily_visits_site_id_fkey";

-- DropForeignKey
ALTER TABLE "site_media" DROP CONSTRAINT "site_media_site_id_fkey";

-- DropForeignKey
ALTER TABLE "sites" DROP CONSTRAINT "sites_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "verification_codes" DROP CONSTRAINT "verification_codes_user_id_fkey";

-- DropIndex
DROP INDEX "sites_status_activated_at_locked_views_pending_idx";

-- DropIndex
DROP INDEX "sites_status_activated_at_trial_ends_at_idx";

-- AlterTable: added nullable, backfilled from the plan and the buyer, then required.
ALTER TABLE "orders" ADD COLUMN     "buyer_email" VARCHAR(320),
ADD COLUMN     "buyer_name" VARCHAR(200),
ADD COLUMN     "discount_minor" BIGINT NOT NULL DEFAULT 0,
ADD COLUMN     "needs_review" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "plan_name" VARCHAR(120),
ADD COLUMN     "review_reason" VARCHAR(300),
ADD COLUMN     "subtotal_minor" BIGINT,
ADD COLUMN     "tax_minor" BIGINT NOT NULL DEFAULT 0;

UPDATE "orders" o
SET "buyer_email" = u."email",
    "buyer_name" = u."name",
    "plan_name" = p."name",
    "subtotal_minor" = o."amount_minor"
FROM "users" u, "plans" p
WHERE u."id" = o."user_id" AND p."id" = o."plan_id";

ALTER TABLE "orders" ALTER COLUMN "buyer_email" SET NOT NULL,
ALTER COLUMN "buyer_name" SET NOT NULL,
ALTER COLUMN "plan_name" SET NOT NULL,
ALTER COLUMN "subtotal_minor" SET NOT NULL;

-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "captured_at" TIMESTAMPTZ(6),
ADD COLUMN     "raw_response" JSONB;

-- AlterTable
ALTER TABLE "refunds" ADD COLUMN     "reason" VARCHAR(500),
ADD COLUMN     "status" "RefundStatus" NOT NULL DEFAULT 'PROCESSED';

-- AlterTable
ALTER TABLE "rsvps" ADD COLUMN     "deleted_at" TIMESTAMPTZ(6);

-- AlterTable
ALTER TABLE "site_media" ADD COLUMN     "deleted_at" TIMESTAMPTZ(6);

-- AlterTable
ALTER TABLE "sites" ADD COLUMN     "activation_order_id" UUID,
ADD COLUMN     "deleted_at" TIMESTAMPTZ(6);

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "deleted_at" TIMESTAMPTZ(6);

-- CreateTable
CREATE TABLE "site_slug_history" (
    "slug" VARCHAR(63) NOT NULL,
    "site_id" UUID NOT NULL,
    "released_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_slug_history_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "actor" "AuditActor" NOT NULL,
    "actor_user_id" UUID,
    "action" VARCHAR(64) NOT NULL,
    "entity_type" VARCHAR(40) NOT NULL,
    "entity_id" VARCHAR(64) NOT NULL,
    "data" JSONB,
    "request_id" VARCHAR(64),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "site_slug_history_site_id_idx" ON "site_slug_history"("site_id");

-- CreateIndex
CREATE INDEX "audit_logs_entity_type_entity_id_created_at_idx" ON "audit_logs"("entity_type", "entity_id", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_actor_user_id_created_at_idx" ON "audit_logs"("actor_user_id", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_action_created_at_idx" ON "audit_logs"("action", "created_at");

-- AddForeignKey
ALTER TABLE "oauth_accounts" ADD CONSTRAINT "oauth_accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "verification_codes" ADD CONSTRAINT "verification_codes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sites" ADD CONSTRAINT "sites_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sites" ADD CONSTRAINT "sites_activation_order_id_fkey" FOREIGN KEY ("activation_order_id") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_slug_history" ADD CONSTRAINT "site_slug_history_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_media" ADD CONSTRAINT "site_media_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_daily_visits" ADD CONSTRAINT "site_daily_visits_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rsvps" ADD CONSTRAINT "rsvps_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "sites"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Backfill: which order activated each already-active site.
-- ---------------------------------------------------------------------------
UPDATE "sites" s
SET "activation_order_id" = (
  SELECT o."id" FROM "orders" o
  WHERE o."site_id" = s."id" AND o."status" IN ('PAID', 'PARTIALLY_REFUNDED')
  ORDER BY o."paid_at" ASC
  LIMIT 1
)
WHERE s."activated_at" IS NOT NULL;

-- ---------------------------------------------------------------------------
-- Partial indexes: each covers only the rows a sweep or a person still has to
-- look at, so they stay small however many sites and orders accumulate.
-- ---------------------------------------------------------------------------
CREATE INDEX "sites_trial_end_due_idx" ON "sites" ("trial_ends_at")
  WHERE "status" = 'PUBLISHED' AND "activated_at" IS NULL AND "trial_end_notified_at" IS NULL AND "deleted_at" IS NULL;

CREATE INDEX "sites_locked_views_due_idx" ON "sites" ("locked_views_notified_at")
  WHERE "status" = 'PUBLISHED' AND "activated_at" IS NULL AND "locked_views_pending" > 0 AND "deleted_at" IS NULL;

CREATE INDEX "orders_needs_review_idx" ON "orders" ("created_at") WHERE "needs_review";

CREATE INDEX "payment_webhook_events_unprocessed_idx" ON "payment_webhook_events" ("received_at") WHERE "processed_at" IS NULL;

-- ---------------------------------------------------------------------------
-- CHECK constraints: the rules the application keeps, enforced by the
-- database too, so no code path or manual fix can store a contradiction.
-- ---------------------------------------------------------------------------
ALTER TABLE "plans"
  ADD CONSTRAINT "plans_amount_positive" CHECK ("amount_minor" > 0),
  ADD CONSTRAINT "plans_currency_iso" CHECK ("currency" ~ '^[A-Z]{3}$');

ALTER TABLE "orders"
  ADD CONSTRAINT "orders_amount_positive" CHECK ("amount_minor" > 0),
  ADD CONSTRAINT "orders_parts_non_negative" CHECK ("subtotal_minor" >= 0 AND "discount_minor" >= 0 AND "tax_minor" >= 0),
  ADD CONSTRAINT "orders_total_is_consistent" CHECK ("amount_minor" = "subtotal_minor" - "discount_minor" + "tax_minor"),
  ADD CONSTRAINT "orders_currency_iso" CHECK ("currency" ~ '^[A-Z]{3}$'),
  ADD CONSTRAINT "orders_paid_at_matches_status" CHECK (("status" IN ('PAID', 'PARTIALLY_REFUNDED', 'REFUNDED')) = ("paid_at" IS NOT NULL)),
  ADD CONSTRAINT "orders_review_has_reason" CHECK (NOT "needs_review" OR "review_reason" IS NOT NULL);

ALTER TABLE "payments"
  ADD CONSTRAINT "payments_amount_non_negative" CHECK ("amount_minor" >= 0),
  ADD CONSTRAINT "payments_currency_iso" CHECK ("currency" ~ '^[A-Z]{3}$');

ALTER TABLE "refunds"
  ADD CONSTRAINT "refunds_amount_positive" CHECK ("amount_minor" > 0);

ALTER TABLE "sites"
  ADD CONSTRAINT "sites_slug_format" CHECK (
    char_length("slug") BETWEEN 3 AND 40
    AND "slug" ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?$'
    AND "slug" NOT LIKE '%--%'
  ),
  ADD CONSTRAINT "sites_published_has_content" CHECK ("status" <> 'PUBLISHED' OR "published_content" IS NOT NULL),
  ADD CONSTRAINT "sites_locked_views_coherent" CHECK ("locked_views_pending" BETWEEN 0 AND "locked_views_total"),
  ADD CONSTRAINT "sites_activation_order_needs_activation" CHECK ("activation_order_id" IS NULL OR "activated_at" IS NOT NULL);

ALTER TABLE "rsvps"
  ADD CONSTRAINT "rsvps_guest_count_range" CHECK ("guest_count" BETWEEN 0 AND 20),
  ADD CONSTRAINT "rsvps_not_attending_brings_nobody" CHECK ("response" <> 'NOT_ATTENDING' OR "guest_count" = 0);

ALTER TABLE "site_daily_visits"
  ADD CONSTRAINT "site_daily_visits_coherent" CHECK ("locked_attempts" BETWEEN 0 AND "views");

ALTER TABLE "site_media"
  ADD CONSTRAINT "site_media_size_positive" CHECK ("size_bytes" > 0);

ALTER TABLE "users"
  ADD CONSTRAINT "users_deleted_status_coherent" CHECK (("status" = 'DELETED') = ("deleted_at" IS NOT NULL));

-- ---------------------------------------------------------------------------
-- No hard deletes. Every table holding user data, money or history refuses
-- DELETE and TRUNCATE; the application soft-deletes (deleted_at) instead.
--
-- If a hard delete is ever truly required (a legal erasure request, a
-- retention purge), the purging transaction must first write an audit_logs
-- row describing it and then run:
--     SET LOCAL welcomeme.allow_hard_delete = 'on';
-- which lifts the guard for that transaction only.
--
-- verification_codes and refresh_tokens are short-lived credentials, not
-- user data, and are left purgeable.
-- ---------------------------------------------------------------------------
CREATE FUNCTION "welcomeme_forbid_hard_delete"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF current_setting('welcomeme.allow_hard_delete', true) = 'on' THEN
    RETURN OLD;
  END IF;
  RAISE EXCEPTION 'Hard delete refused on "%": soft-delete instead (set deleted_at). A required purge must write an audit_logs row and SET LOCAL welcomeme.allow_hard_delete = ''on''.', TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END;
$$;

CREATE FUNCTION "welcomeme_forbid_truncate"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'TRUNCATE refused on "%": WelcomeMe never bulk-deletes user data.', TG_TABLE_NAME
    USING ERRCODE = 'restrict_violation';
END;
$$;

CREATE FUNCTION "welcomeme_audit_is_append_only"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only: rows cannot be changed.'
    USING ERRCODE = 'restrict_violation';
END;
$$;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'users', 'oauth_accounts', 'templates', 'sites', 'site_slug_history', 'site_media',
    'site_daily_visits', 'rsvps', 'plans', 'orders', 'payments', 'refunds',
    'payment_webhook_events', 'email_deliveries', 'audit_logs'
  ] LOOP
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE DELETE ON %I FOR EACH ROW EXECUTE FUNCTION "welcomeme_forbid_hard_delete"()',
      t || '_no_hard_delete', t
    );
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE TRUNCATE ON %I FOR EACH STATEMENT EXECUTE FUNCTION "welcomeme_forbid_truncate"()',
      t || '_no_truncate', t
    );
  END LOOP;
END;
$$;

CREATE TRIGGER "audit_logs_append_only" BEFORE UPDATE ON "audit_logs"
  FOR EACH ROW EXECUTE FUNCTION "welcomeme_audit_is_append_only"();
