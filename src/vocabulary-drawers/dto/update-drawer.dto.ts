
import { IsOptional, IsString, MaxLength, IsNotEmpty } from 'class-validator';

export class UpdateDrawerDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
