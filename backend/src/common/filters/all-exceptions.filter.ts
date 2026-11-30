import { ArgumentsHost, Catch, HttpException, InternalServerErrorException, Logger } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { activity } from '../../shared/logging/activity';
import { describeUnhandledError } from '../../shared/logging/unhandled-error';

/**
 * The one place an unexpected error is written to the log.
 *
 * - An `HttpException` is answered exactly as Nest would. A 4xx is not logged
 *   here (the request log already warns, one line); a 5xx the code threw on
 *   purpose is logged with its reason, because the request log only has the
 *   status.
 * - Anything else is a bug or an outage. It is logged once at error level,
 *   with its stack (so Cloud Error Reporting groups it), the request id,
 *   method, path and user id (added by the logger from the request context),
 *   and answered with a plain 500.
 *
 * Nest's default filter logs the raw error message, and libraries quote their
 * input in messages (Prisma prints the query arguments, an email address
 * among them). This filter redacts message and stack first.
 *
 * Registered in main.ts with `app.useGlobalFilters`.
 */
@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  private readonly logger = new Logger('Unhandled');

  override catch(exception: unknown, host: ArgumentsHost): void {
    if (exception instanceof HttpException) {
      // A 4xx is the caller's doing and the request log already warns. A 5xx
      // thrown on purpose (storage or provider unavailable) would otherwise
      // leave only "503" behind, with the reason lost: record it, redacted.
      if (exception.getStatus() >= 500 && host.getType() === 'http') {
        const info = describeUnhandledError(exception);
        activity(
          this.logger,
          'http.server_error',
          { status: exception.getStatus(), errorName: info.name, error: info.message },
          'error',
          info.stack,
        );
      }
      super.catch(exception, host);
      return;
    }

    if (host.getType() === 'http') {
      const info = describeUnhandledError(exception);
      // The stack goes as a separate argument, which is how the structured
      // logger recognises an error event.
      activity(
        this.logger,
        'http.unhandled_error',
        { errorName: info.name, errorCode: info.code, error: info.message },
        'error',
        info.stack,
      );
    } else {
      const info = describeUnhandledError(exception);
      activity(this.logger, 'process.unhandled_error', { errorName: info.name, error: info.message }, 'error', info.stack);
    }

    super.catch(new InternalServerErrorException(), host);
  }
}
