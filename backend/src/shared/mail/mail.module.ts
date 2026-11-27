import { Global, Logger, Module } from '@nestjs/common';
import { AppConfig } from '../../config/config.module';
import { MailService } from './application/mail.service';
import { MailProvider } from './domain/mail-provider.port';
import { LogMailAdapter } from './infrastructure/log-mail.adapter';
import { Msg91MailAdapter } from './infrastructure/msg91-mail.adapter';
import { ResendMailAdapter } from './infrastructure/resend-mail.adapter';
import { SmtpMailAdapter } from './infrastructure/smtp-mail.adapter';

/**
 * Email, assembled from configuration — JSMF's mail module unchanged.
 *
 * MAIL_DRIVER picks the provider (resend | msg91 | smtp | log); switching
 * between Resend and MSG91 is that one env var on the Cloud Run service.
 * Every email is written in this repository (shared/mail/templates), so the
 * provider only delivers — what people receive is identical on either.
 */
@Global()
@Module({
  providers: [
    LogMailAdapter,
    {
      provide: MailProvider,
      useFactory: (config: AppConfig, log: LogMailAdapter): MailProvider => {
        switch (config.get('MAIL_DRIVER')) {
          case 'resend':
            return new ResendMailAdapter(config);
          case 'msg91':
            return new Msg91MailAdapter(config);
          case 'smtp':
            return new SmtpMailAdapter(config);
          default:
            if (config.isProduction) {
              // Only reachable with MAIL_LOG_IN_PRODUCTION=true (env.ts refuses it otherwise).
              new Logger('MailModule').warn(
                'MAIL_DRIVER=log in production (pre-launch mode): emails, including sign-up codes, are written to the log and NOT sent. Switch MAIL_DRIVER to resend or msg91 before launch.',
              );
            }
            return log;
        }
      },
      inject: [AppConfig, LogMailAdapter],
    },
    MailService,
  ],
  exports: [MailProvider, MailService],
})
export class MailModule {}
