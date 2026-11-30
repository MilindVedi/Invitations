import { Body, Controller, HttpCode, HttpStatus, Logger, Post, Req } from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import type { Request } from 'express';
import { Public } from '../../common/decorators/public.decorator';
import { activity } from '../../shared/logging/activity';
import { sanitiseClientError } from '../../shared/logging/client-error';
import { errorReportFields } from '../../shared/logging/error-reporting';

export class ClientErrorDto {
  @ApiProperty({ description: 'The error message (truncated and redacted on the server)' })
  @IsString()
  @MaxLength(2000)
  message!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(10_000)
  stack?: string;

  @ApiPropertyOptional({ description: 'Page path; the query string is dropped' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  path?: string;

  @ApiPropertyOptional({ description: 'Build/release id of the web app' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  release?: string;

  @ApiPropertyOptional({ description: "Next.js's server error digest" })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  digest?: string;
}

/**
 * Where the web app reports an error a visitor hit in the browser (the
 * `error.tsx` and `global-error.tsx` boundaries). Anonymous on purpose — the
 * page that crashed may be the sign-in page — so it is throttled hard, takes
 * only a handful of short fields, and cleans all of them before writing one
 * `client.error` line shaped as a Cloud Error Reporting event.
 */
@ApiTags('observability')
@Public()
@Controller('client-errors')
export class ClientErrorsController {
  private readonly logger = new Logger('Client');

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Report a browser error (message, stack, path, release — nothing else)' })
  report(@Body() dto: ClientErrorDto, @Req() request: Request): void {
    const record = sanitiseClientError(dto);
    const text =
      record.stack && record.stack.includes(record.message)
        ? record.stack
        : [record.message, record.stack].filter(Boolean).join('\n');
    const userAgent = request.get('user-agent')?.slice(0, 160);

    activity(
      this.logger,
      'client.error',
      {
        // A message of its own (rather than the activity summary) is what Error Reporting groups on.
        message: text,
        path: record.path,
        release: record.release,
        digest: record.digest,
        ip: request.ip,
        userAgent,
        ...errorReportFields(
          { service: 'welcomeme-web-browser', version: record.release ?? 'unknown' },
          {
            httpRequest: { url: record.path, userAgent },
            // Needed when the browser sent no stack; Error Reporting drops an event with neither.
            reportLocation: { filePath: 'browser', lineNumber: 0, functionName: record.path ?? 'unknown' },
          },
        ),
      },
      'error',
    );
  }
}
