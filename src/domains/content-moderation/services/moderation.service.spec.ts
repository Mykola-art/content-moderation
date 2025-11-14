import { BadGatewayException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { ModerationService } from './moderation.service';
import { AiModerationService } from './ai-moderation.service';
import { ModerationRepository } from '../repositories/moderation.repository';
import { AnalyzeContentDto, ContentType } from '../dto/analyze-content.dto';

describe('ModerationService', () => {
  let service: ModerationService;
  let aiService: any;
  let repository: any;
  let cache: any;

  beforeEach(() => {
    aiService = { analyzeContent: jest.fn() };
    repository = { 
      saveResult: jest.fn(),
      findById: jest.fn(),
      review: jest.fn(),
      getStats: jest.fn()
    };
    cache = { get: jest.fn(), set: jest.fn() };

    service = new ModerationService(aiService, repository, cache);
  });

  describe('analyze', () => {
    it('should analyze content (AI API) and save result', async () => {
      const dto: AnalyzeContentDto = { 
        content: 'mock Text', 
        contentType: ContentType.TEXT 
      };
  
      aiService.analyzeContent.mockResolvedValue({
        flagged: true,
        severity: 'high',
        categories: ['offensive_language'],
        scores: { offensive_language: 0.95 },
      });
  
      repository.saveResult.mockResolvedValue({
        id: '1',
        content: dto.content,
        contentType: dto.contentType,
        flagged: true,
        severity: 'high',
        categories: ['offensive_language'],
        scores: { offensive_language: 0.95 },
      });
  
      const result = await service.analyze(dto);
  
      expect(aiService.analyzeContent).toHaveBeenCalledWith(dto.content);
      expect(repository.saveResult).toHaveBeenCalled();
      expect(result.flagged).toBe(true);
      expect(result.severity).toBe('high');
      expect(result.categories).toContain('offensive_language');
      expect(result.scores.offensive_language).toBeCloseTo(0.95);
    });
  

    it('should throw BadGatewayException if AI fails', async () => {
      aiService.analyzeContent.mockRejectedValue(new Error('AI down'));

      await expect(service.analyze({ content: 'x', contentType: ContentType.TEXT }))
        .rejects
        .toThrow(BadGatewayException);
    });

    it('should throw InternalServerErrorException if saving fails', async () => {
      aiService.analyzeContent.mockResolvedValue({
        flagged: false,
        severity: 'low',
        categories: [],
        scores: { safe: 0.99 },
      });
      repository.saveResult.mockRejectedValue(new Error('DB error'));

      await expect(service.analyze({ content: 'ok', contentType: ContentType.TEXT }))
        .rejects
        .toThrow(InternalServerErrorException);
    });
  });

  describe('getResultById', () => {
    it('should return result and call review', async () => {
      const resultData = { id: '1', content: 'text', flagged: false };
      repository.findById.mockResolvedValue(resultData);

      const result = await service.getResultById('1');

      expect(repository.findById).toHaveBeenCalledWith('1');
      expect(repository.review).toHaveBeenCalledWith('1');
      expect(result).toBe(resultData);
    });

    it('should throw BadRequestException if not found', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.getResultById('999'))
        .rejects
        .toThrow(BadRequestException);
    });

    it('should throw InternalServerErrorException if review fails', async () => {
      repository.findById.mockResolvedValue({ id: '1', content: 'text' });
      repository.review.mockRejectedValue(new Error('DB error'));

      await expect(service.getResultById('1'))
        .rejects
        .toThrow(InternalServerErrorException);
    });
  });

  describe('getStats', () => {
    it('should return cached result if exists', async () => {
      cache.get.mockResolvedValue([{ day: '2025-08-28', total: 5 }]);
      const result = await service.getStats(7);

      expect(cache.get).toHaveBeenCalledWith('stats:7');
      expect(result).toEqual([{ day: '2025-08-28', total: 5 }]);
      expect(repository.getStats).not.toHaveBeenCalled();
    });

    it('should fetch from repo and cache if no cache', async () => {
      cache.get.mockResolvedValue(null);
      const repoData = [{ day: '2025-08-28', total: 3 }];
      repository.getStats.mockResolvedValue(repoData);

      const result = await service.getStats(7);

      expect(cache.get).toHaveBeenCalledWith('stats:7');
      expect(repository.getStats).toHaveBeenCalledWith(7);
      expect(cache.set).toHaveBeenCalledWith('stats:7', repoData);
      expect(result).toEqual(repoData);
    });

    it('should throw InternalServerErrorException if repository fails', async () => {
      cache.get.mockResolvedValue(null);
      repository.getStats.mockRejectedValue(new Error('DB error'));

      await expect(service.getStats(7))
        .rejects
        .toThrow(InternalServerErrorException);
    });
  });
});
