import {
  IsInt,
  IsNumber,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsIn,
  Min,
  Max,
} from 'class-validator';

export class CreateToeflQuestionDto {
  @IsString()
  @IsNotEmpty()
  question_text: string;

  @IsString()
  @IsNotEmpty()
  option_a: string;

  @IsString()
  @IsNotEmpty()
  option_b: string;

  @IsString()
  @IsNotEmpty()
  option_c: string;

  @IsString()
  @IsNotEmpty()
  option_d: string;

  @IsString()
  @IsIn(['A', 'B', 'C', 'D'])
  correct_option: string;

  @IsOptional()
  @IsString()
  explanation?: string;

  @IsInt()
  @Min(1)
  @Max(32767)
  question_order: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  points?: number;
}