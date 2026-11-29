import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { Matches } from 'class-validator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import type { AuthenticatedUser } from '../../identity/application/auth.service';
import { PlanService, type PlanView } from '../application/plan.service';

export class SetPriceDto {
  @ApiProperty({ example: '19900', description: 'Whole paise, as a string (₹199 = "19900")' })
  @Matches(/^[1-9][0-9]{2,8}$/, { message: 'Enter the price in whole paise, at least 100 (₹1)' })
  amountMinor!: string;
}

/** The activation price. ADMIN only; every change is in audit_logs. */
@ApiTags('admin: pricing')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('admin/pricing')
export class AdminPricingController {
  constructor(private readonly plans: PlanService) {}

  @Get()
  @ApiOperation({ summary: 'The current activation price' })
  get(): Promise<PlanView> {
    return this.plans.view();
  }

  @Put()
  @ApiOperation({ summary: 'Change the activation price (existing orders keep their own price)' })
  set(@Body() dto: SetPriceDto, @CurrentUser() user: AuthenticatedUser): Promise<PlanView> {
    return this.plans.setPrice(BigInt(dto.amountMinor), user.id);
  }
}
