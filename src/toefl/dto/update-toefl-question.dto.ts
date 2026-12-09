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

export class UpdateToeflQuestionDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  question_text?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  option_a?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  option_b?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  option_c?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  option_d?: string;

  @IsOptional()
  @IsString()
  @IsIn(['A', 'B', 'C', 'D'])
  correct_option?: string;

  @IsOptional()
  @IsString()
  explanation?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(32767)
  question_order?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  points?: number;
}