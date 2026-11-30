-- CreateTable
CREATE TABLE "platform_settings" (
    "key" VARCHAR(64) NOT NULL,
    "value" JSONB NOT NULL,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    "updated_by_id" UUID,

    CONSTRAINT "platform_settings_pkey" PRIMARY KEY ("key")
);

-- AddForeignKey
ALTER TABLE "platform_settings" ADD CONSTRAINT "platform_settings_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- No hard deletes, as everywhere else (production_hardening's functions): a
-- setting is switched off by updating its value, and every change is audited.
CREATE TRIGGER "platform_settings_no_hard_delete" BEFORE DELETE ON "platform_settings"
  FOR EACH ROW EXECUTE FUNCTION "welcomeme_forbid_hard_delete"();
CREATE TRIGGER "platform_settings_no_truncate" BEFORE TRUNCATE ON "platform_settings"
  FOR EACH STATEMENT EXECUTE FUNCTION "welcomeme_forbid_truncate"();
