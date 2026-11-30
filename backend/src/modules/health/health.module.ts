import { Module } from '@nestjs/common';
import { ClientErrorsController } from './client-errors.controller';
import { HealthController } from './health.controller';

@Module({ controllers: [HealthController, ClientErrorsController] })
export class HealthModule {}
