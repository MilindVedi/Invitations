import { Module } from '@nestjs/common';
import { AppConfig } from '../../config/config.module';
import { StorageService } from './application/storage.service';
import { StorageProvider } from './domain/storage-provider.port';
import { GcsStorageAdapter } from './infrastructure/gcs-storage.adapter';
import { LocalStorageAdapter } from './infrastructure/local-storage.adapter';
import { LocalStorageController } from './http/local-storage.controller';

/** Present only when GCS buckets are configured; null otherwise. */
const GCS_ADAPTER = Symbol('GCS_ADAPTER');

/**
 * Storage, assembled from configuration — copied from JSMF with the
 * Cloudinary adapter left out (WelcomeMe never had files there).
 *
 * Writes go to STORAGE_DRIVER; reads go to whichever provider each row records,
 * so switching providers later is a background migration, not a flag day.
 */
@Module({
  controllers: [LocalStorageController],
  providers: [
    // Always constructed: objects written to disk in development stay readable.
    LocalStorageAdapter,
    {
      provide: GCS_ADAPTER,
      useFactory: (config: AppConfig): GcsStorageAdapter | null =>
        config.get('GCS_PRIVATE_BUCKET') ? new GcsStorageAdapter(config) : null,
      inject: [AppConfig],
    },
    {
      provide: StorageService,
      useFactory: (
        config: AppConfig,
        local: LocalStorageAdapter,
        gcsAdapter: GcsStorageAdapter | null,
      ): StorageService => {
        const candidates: (StorageProvider | null)[] = [local, gcsAdapter];
        const available = candidates.filter(
          (adapter): adapter is StorageProvider => adapter !== null,
        );
        const active = config.get('STORAGE_DRIVER') === 'gcs' ? gcsAdapter : local;

        if (!active) {
          // Unreachable via env validation; kept because silently writing to the
          // wrong provider is worse than a redundant check.
          throw new Error('STORAGE_DRIVER=gcs but the GCS adapter could not be constructed');
        }

        return new StorageService(active, available);
      },
      inject: [AppConfig, LocalStorageAdapter, GCS_ADAPTER],
    },
  ],
  exports: [StorageService],
})
export class StorageModule {}
