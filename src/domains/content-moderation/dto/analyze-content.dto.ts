import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
export enum ContentType {
    TEXT = 'text',
    IMAGE = 'image',
    VIDEO = 'video',
    HTML = 'html',
  }
export class AnalyzeContentDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(20000)
    content!: string;

    @IsEnum(ContentType)
    contentType!: ContentType;
    
    @IsOptional()
    @IsString()
    requestId?: string;
}