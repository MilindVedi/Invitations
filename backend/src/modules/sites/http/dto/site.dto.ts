import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateSiteDto {
  @ApiProperty({ example: 'engagement-classic' })
  @IsString()
  @MaxLength(80)
  templateKey!: string;

  @ApiPropertyOptional({ example: 'Milind & Priya' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({ example: 'milind-engagement', description: 'Suggested from the title when omitted.' })
  @IsOptional()
  @IsString()
  @MaxLength(63)
  slug?: string;
}

export class UpdateSiteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(63)
  slug?: string;

  @ApiPropertyOptional({ description: 'Switch design; the content is kept.' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  templateKey?: string;

  /** Validated against the invitation content schema (src/modules/sites/domain/content.ts). */
  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  @IsOptional()
  @IsObject()
  content?: Record<string, unknown>;
}
