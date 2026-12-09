import {
  IsIn,
  IsNotEmpty,
  IsString,
} from 'class-validator';

export class CompleteOnboardingDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(['Beginner', 'Intermediate', 'Advanced'])
  english_level: string;
}
