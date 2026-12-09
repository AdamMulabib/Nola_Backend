
import { IsUUID } from 'class-validator';

export class AddWordToDrawerDto {
  @IsUUID()
  vocabulary_id: string;
}
