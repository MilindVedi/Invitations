import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { RsvpResponse } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import type { AuthenticatedUser } from '../identity/application/auth.service';
import { RsvpService } from './rsvp.service';

export class RsvpDto {
  @ApiProperty({ example: 'Anita Verma' })
  @IsString()
  @MinLength(1, { message: 'Enter your name' })
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({ example: '+91 98765 43210' })
  @IsOptional()
  @IsString()
  @Matches(/^[+\d][\d\s()-]{5,31}$/, { message: 'Enter a valid phone number' })
  phone?: string;

  @ApiProperty({ enum: RsvpResponse })
  @IsEnum(RsvpResponse)
  response!: RsvpResponse;

  @ApiProperty({ example: 2, description: 'Including yourself' })
  @IsInt()
  @Min(0)
  @Max(20)
  guestCount!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  message?: string;
}

export class UpdateRsvpDto extends RsvpDto {
  @ApiProperty()
  @IsString()
  @MinLength(20)
  @MaxLength(100)
  editKey!: string;
}

@ApiTags('rsvp')
@Controller()
export class RsvpController {
  constructor(private readonly rsvps: RsvpService) {}

  @Public()
  @Post('public/sites/:slug/rsvps')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'A guest RSVPs — returns an edit key the browser keeps' })
  submit(@Param('slug') slug: string, @Body() dto: RsvpDto) {
    return this.rsvps.submit(slug, dto);
  }

  @Public()
  @Put('public/sites/:slug/rsvps/:rsvpId')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'A guest changes their RSVP using their edit key' })
  update(@Param('slug') slug: string, @Param('rsvpId', ParseUUIDPipe) rsvpId: string, @Body() dto: UpdateRsvpDto) {
    const { editKey, ...input } = dto;
    return this.rsvps.update(slug, rsvpId, editKey, input);
  }

  @Get('sites/:id/rsvps')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'RSVPs for my site, with a headcount summary' })
  list(@CurrentUser() user: AuthenticatedUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.rsvps.listForOwner(user.id, id);
  }

  @Delete('sites/:id/rsvps/:rsvpId')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove an RSVP from my site' })
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('rsvpId', ParseUUIDPipe) rsvpId: string,
  ): Promise<void> {
    return this.rsvps.removeForOwner(user.id, id, rsvpId);
  }
}
