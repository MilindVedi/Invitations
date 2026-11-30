import { Controller, HttpCode, Injectable, Logger, Module, Post, UseGuards } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ApiExcludeController } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator';
import { InternalOnlyGuard } from '../../common/guards/internal-only.guard';
import { AppConfig } from '../../config/config.module';
import { activity, activityError } from '../../shared/logging/activity';
import { SweepRegistry } from '../../shared/scheduling/sweep-registry';

/**
 * Runs every registered sweep (payment reconciliation, owner notifications)
 * one after another, never two runs at once in this process.
 */
@Injectable()
export class SweepRunner {
  private readonly logger = new Logger(SweepRunner.name);
  private running = false;

  constructor(
    private readonly registry: SweepRegistry,
    private readonly config: AppConfig,
  ) {}

  async run(trigger: 'cron' | 'http'): Promise<{ ran: boolean; reason?: string; results?: Record<string, unknown> }> {
    if (this.running) {
      activity(this.logger, 'sweep.skipped', { trigger, reason: 'already running' }, 'warn');
      return { ran: false, reason: 'already-running' };
    }
    this.running = true;
    try {
      const results = await this.registry.runAll();
      const failed = Object.values(results).filter((r) => r !== null && typeof r === 'object' && 'error' in r).length;
      activity(this.logger, 'sweep.run_completed', { trigger, sweeps: Object.keys(results).length, failed }, failed > 0 ? 'warn' : 'log');
      return { ran: true, results };
    } catch (cause) {
      activityError(this.logger, 'sweep.run_failed', cause, { trigger });
      return { ran: false, reason: 'failed' };
    } finally {
      this.running = false;
    }
  }

  /**
   * In-process clock, for Docker Compose / a VM / min-instances >= 1. On Cloud
   * Run at min-instances=0 there is no process between requests for a timer to
   * fire in — set SWEEP_TRIGGER=http and let Cloud Scheduler call the endpoint.
   */
  @Cron('*/5 * * * *')
  async onTick(): Promise<void> {
    if (this.config.get('SWEEP_TRIGGER') !== 'cron') return;
    await this.run('cron');
  }
}

/**
 * Cloud Scheduler's way in. `@Public` only skips the app's JWT check: Cloud Run
 * IAM admits just the scheduler and the web app's service account, and
 * InternalOnlyGuard refuses anything that came through the web app's proxy —
 * so the public cannot trigger this through the frontend (the confused-deputy
 * fix from JSMF). Answers 200 even when skipped, so the scheduler does not retry.
 */
@ApiExcludeController()
@Controller('internal')
@UseGuards(InternalOnlyGuard)
export class InternalSweepsController {
  constructor(private readonly runner: SweepRunner) {}

  @Post('sweeps')
  @Public()
  @SkipThrottle()
  @HttpCode(200)
  trigger() {
    return this.runner.run('http');
  }
}

@Module({
  controllers: [InternalSweepsController],
  providers: [SweepRunner],
})
export class SweepsModule {}
