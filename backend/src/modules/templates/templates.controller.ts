import { BadRequestException, Controller, Get, Header, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Occasion } from '@prisma/client';
import { Public } from '../../common/decorators/public.decorator';
import { PrismaService } from '../../shared/prisma/prisma.service';

const OCCASION_LABELS: Record<Occasion, string> = {
  ENGAGEMENT: 'Engagement',
  WEDDING: 'Wedding',
  BIRTHDAY: 'Birthday',
  ANNIVERSARY: 'Anniversary',
  BABY_SHOWER: 'Baby shower',
  HOUSEWARMING: 'Housewarming',
  OTHER: 'Other celebration',
};

/** The public catalogue: "Choose occasion → Select template". */
@ApiTags('templates')
@Public()
@Controller()
export class TemplatesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('occasions')
  @Header('Cache-Control', 'public, max-age=300')
  @ApiOperation({ summary: 'Occasions, with how many templates each has' })
  async occasions() {
    const counts = await this.prisma.template.groupBy({
      by: ['occasion'],
      where: { isActive: true },
      _count: { _all: true },
    });
    const byOccasion = new Map(counts.map((row) => [row.occasion, row._count._all]));
    return Object.values(Occasion).map((key) => ({
      key,
      label: OCCASION_LABELS[key],
      templateCount: byOccasion.get(key) ?? 0,
    }));
  }

  @Get('templates')
  @Header('Cache-Control', 'public, max-age=300')
  @ApiQuery({ name: 'occasion', required: false, enum: Occasion })
  @ApiOperation({ summary: 'Active templates, optionally for one occasion' })
  async list(@Query('occasion') occasion?: string) {
    if (occasion && !(occasion in Occasion)) throw new BadRequestException('Unknown occasion');
    return this.prisma.template.findMany({
      where: { isActive: true, ...(occasion ? { occasion: occasion as Occasion } : {}) },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        key: true,
        occasion: true,
        name: true,
        description: true,
        previewImageUrl: true,
        sections: true,
        isPremium: true,
      },
    });
  }

  @Get('templates/:key')
  @Header('Cache-Control', 'public, max-age=300')
  @ApiOperation({ summary: 'One template, with its starting content (for previews)' })
  async get(@Param('key') key: string) {
    const template = await this.prisma.template.findFirst({
      where: { key, isActive: true },
      select: {
        key: true,
        occasion: true,
        name: true,
        description: true,
        previewImageUrl: true,
        sections: true,
        isPremium: true,
        defaultContent: true,
      },
    });
    if (!template) throw new NotFoundException('Template not found');
    return template;
  }
}
