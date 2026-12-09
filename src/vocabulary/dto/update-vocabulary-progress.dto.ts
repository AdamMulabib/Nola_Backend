
import { IsIn, IsString } from 'class-validator';

export class UpdateVocabularyProgressDto {
  @IsString()
  @IsIn(['NEW', 'LEARNING', 'MASTERED'])
  status: string;
}
