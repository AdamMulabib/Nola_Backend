
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class UpdateSpeakingSentenceDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  sentence_text?: string;

  @IsOptional()
  @IsString()
  translation_id?: string;

  @IsOptional()
  @IsString()
  audio_url?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  sentence_order?: number;
}
