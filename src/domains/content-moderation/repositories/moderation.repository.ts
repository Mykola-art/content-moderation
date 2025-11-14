import { Injectable } from '@nestjs/common';
import { ModerationResultDto } from '../dto/moderation-result.dto';
import { PrismaService } from '../../../prisma/prisma.service';


@Injectable()
export class ModerationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async saveResult(data: {
    content: string;
    flagged: boolean;
    severity: 'low' | 'medium' | 'high';
    categories: string[];
    scores: Record<string, number>;
  }): Promise<ModerationResultDto> {
    const saved = await this.prisma.moderationResult.create({
      data: {
        content: data.content,
        flagged: data.flagged,
        severity: data.severity,
        categories: data.categories,
        scores: data.scores,
      },
    });

    return saved as ModerationResultDto;
  }

  async findById(id: string): Promise<ModerationResultDto | null> {
    return (await this.prisma.moderationResult.findUnique({
      where: { id },
    })) as ModerationResultDto | null;
  }

  async review(id:string){
    return await this.prisma.moderationResult.update({
      where: { id },
      data: {
        reviewStatus: "reviewed",
        reviewedAt: new Date()
      },
    });
  }

  async getStats(days: number) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);

    const results = await this.prisma.moderationResult.groupBy({
      by: ['severity'],
      where: {
        analyzedAt: { gte: fromDate },
      },
      _count: true,
    });

    return results; 
  }
}
