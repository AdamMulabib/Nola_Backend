import { Module } from '@nestjs/common';
import { VocabularyDrawersController } from './vocabulary-drawers.controller.js';
import { VocabularyDrawersService } from './vocabulary-drawers.service.js';

@Module({
  controllers: [VocabularyDrawersController],
  providers: [VocabularyDrawersService]
})
export class VocabularyDrawersModule {}
