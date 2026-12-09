import {
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class ToeflAnswerDto {
  @IsUUID()
  question_id: string;

  @IsOptional()
  @IsString()
  @IsIn(['A', 'B', 'C', 'D'])
  answer?: string;
}

export class SubmitToeflAnswerDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ToeflAnswerDto)
  answers: ToeflAnswerDto[];
}