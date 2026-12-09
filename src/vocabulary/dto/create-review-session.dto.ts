
import {
  IsBoolean,
  IsInt,
  IsISO8601,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class CreateReviewSessionDto {
  @IsUUID()
  vocabulary_id: string;

  @IsBoolean()
  was_correct: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  difficulty_rating?: number;

  @IsOptional()
  @IsISO8601()
  next_review_at?: string;
}
