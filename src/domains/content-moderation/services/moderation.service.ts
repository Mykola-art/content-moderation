import { BadGatewayException, BadRequestException, Inject, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { AnalyzeContentDto } from '../dto/analyze-content.dto';
import { ModerationResultDto } from '../dto/moderation-result.dto';
import { AiModerationService } from './ai-moderation.service';
import { ModerationRepository } from '../repositories/moderation.repository';
import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';

@Injectable()
export class ModerationService {
  private readonly logger = new Logger(ModerationService.name);

  constructor(
    private readonly aiModeration: AiModerationService,
    private readonly repository: ModerationRepository,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async analyze(dto: AnalyzeContentDto): Promise<ModerationResultDto> {

    let aiResult;
    try{
      aiResult = await this.aiModeration.analyzeContent(dto.content);
    }catch(err){
      this.logger.error(err.stack);
      throw new BadGatewayException('AI service unavailable');
    }
  
    try{
      const saved = await this.repository.saveResult({
        content: dto.content,
        flagged: aiResult.flagged,
        categories: aiResult.categories,
        scores: aiResult.scores,
        severity: aiResult.severity,
      });

      this.logger.log('New item saved');
      return saved;
    }catch(err){
      this.logger.error(err.stack);
      throw new InternalServerErrorException();
    }
  }

  async getResultById(id: string): Promise<ModerationResultDto | null> {

    const result = await this.repository.findById(id);
    if(!result){
      this.logger.error('Not found');
      throw new BadRequestException();
    }

    try{
      await this.repository.review(id);
      return result;
    }catch(err){
      this.logger.error(err.stack);
      throw new InternalServerErrorException();
    }
 
  }

  async getStats(days: number) {
    try{
      const cacheKey = `stats:${days}`;
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        this.logger.log(`cashed value: ${JSON.stringify(cached, null, 2)}`);
        return cached;
      }

      const result = await this.repository.getStats(days);
      await this.cacheManager.set(cacheKey, result);

      return result;
    }catch(err){
      this.logger.error(err.stack);
      throw new InternalServerErrorException();
    }
  }
   
}

