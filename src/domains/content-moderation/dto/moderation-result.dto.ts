import { ApiProperty } from '@nestjs/swagger';

export class ModerationResultDto {
  @ApiProperty({ example: true })
  flagged: boolean;

  @ApiProperty({ example: 'high', enum: ['low', 'medium', 'high'] })
  severity: 'low' | 'medium' | 'high';

  @ApiProperty({
    example: ['offensive_language', 'hate_speech'],
    isArray: true,
    type: String,
  })
  categories: string[];

  @ApiProperty({
    example: { offensive_language: 0.95, safe: 0.99 },
  })
  scores: Record<string, number>;

  @ApiProperty({
    example: 'Text',
  })
  content: string;
}
