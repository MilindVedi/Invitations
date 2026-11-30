import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { OrderStatus } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { InsightsService } from '../application/insights.service';
import { parseRange, RANGE_KEYS } from '../domain/range';

class PageQuery {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ description: 'Name, email, address or order number' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;
}

class OverviewQuery {
  @ApiPropertyOptional({ enum: RANGE_KEYS, default: '30d' })
  @IsOptional()
  @IsIn(RANGE_KEYS)
  range?: string;
}

class PaymentsQuery extends PageQuery {
  @ApiPropertyOptional({ description: 'Include the ₹1 payment tests', default: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true' || value === '1')
  @IsBoolean()
  tests = false;

  @ApiPropertyOptional({ enum: OrderStatus })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;
}

class SitesQuery extends PageQuery {
  @ApiPropertyOptional({ enum: ['recent', 'views'], default: 'recent' })
  @IsOptional()
  @IsIn(['recent', 'views'])
  sort: 'recent' | 'views' = 'recent';
}

/**
 * The admin dashboard's data: overview numbers and chart, payments, users (and
 * one user's timeline) and sites. ADMIN only, read-only.
 */
@ApiTags('admin: insights')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('admin/insights')
export class AdminInsightsController {
  constructor(private readonly insights: InsightsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Headline numbers and a per-day chart for a period (7d, 30d, 90d, 365d, all)' })
  overview(@Query() query: OverviewQuery) {
    return this.insights.overview(parseRange(query.range));
  }

  @Get('payments')
  @ApiOperation({ summary: 'Orders, newest first (₹1 tests excluded unless tests=true)' })
  payments(@Query() query: PaymentsQuery) {
    return this.insights.payments({ page: query.page, includeTests: query.tests, status: query.status, search: query.search });
  }

  @Get('users')
  @ApiOperation({ summary: 'Accounts, newest first, with their sites and payments' })
  users(@Query() query: PageQuery) {
    return this.insights.users({ page: query.page, search: query.search });
  }

  @Get('users/:id')
  @ApiOperation({ summary: "One account: sites, payments, consents and a timeline of what they did" })
  user(@Param('id', ParseUUIDPipe) id: string) {
    return this.insights.user(id);
  }

  @Get('sites')
  @ApiOperation({ summary: 'Invitations with owner, status, visits, locked-out visits and RSVPs' })
  sites(@Query() query: SitesQuery) {
    return this.insights.sites({ page: query.page, search: query.search, sort: query.sort });
  }
}
