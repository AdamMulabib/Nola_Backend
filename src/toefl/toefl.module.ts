import { Module } from '@nestjs/common';
import { ToeflController } from './toefl.controller.js';
import { ToeflService } from './toefl.service.js';

@Module({
  controllers: [ToeflController],
  providers: [ToeflService],
})
export class ToeflModule {}