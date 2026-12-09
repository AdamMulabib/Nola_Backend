
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateSpeakingSentenceDto {
  @IsUUID()
  passage_id: string;

  @IsString()
  @IsNotEmpty()
  sentence_text: string;

  @IsOptional()
  @IsString()
  translation_id?: string;

  @IsOptional()
  @IsString()
  audio_url?: string;

  @IsInt()
  @Min(1)
  sentence_order: number;
}
