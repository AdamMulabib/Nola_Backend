import {
  IsUUID,
  IsOptional,
  IsString,
  IsNumber,
  IsBoolean,
  Min,
  Max,
  IsInt,
} from 'class-validator';

export class CreateSpeakingAttemptDto {
  @IsUUID()
  sentence_id: string;

  @IsOptional()
  @IsString()
  audio_url?: string;

  @IsOptional()
  @IsString()
  transcript?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  pronunciation_score?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  accuracy_score?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  fluency_score?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  overall_score?: number;

  @IsOptional()
  @IsString()
  feedback?: string;

  @IsOptional()
  @IsBoolean()
  is_passed?: boolean;
}