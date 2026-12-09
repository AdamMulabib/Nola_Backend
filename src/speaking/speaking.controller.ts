
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Query,
  Body,
  Param,
} from '@nestjs/common';

import { Req, UseGuards } from '@nestjs/common';
import { SpeakingService } from './speaking.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateSpeakingPassageDto } from './dto/create-speaking-passage.dto.js';
import { UpdateSpeakingPassageDto } from './dto/update-speaking-passage.dto.js';
import { CreateSpeakingSentenceDto } from './dto/create-speaking-sentence.dto.js';
import { UpdateSpeakingSentenceDto } from './dto/update-speaking-sentence.dto.js';
import { CreateSpeakingAttemptDto } from './dto/create-speaking-attempt.dto.js';

@Controller('speaking')
export class SpeakingController {
  constructor(private readonly speakingService: SpeakingService) {}

  @Get('passages')
  getAllPassages() {
    return this.speakingService.getAllPassages();
  }

  @Get('passages/:id')
  getPassageDetail(@Param('id') id: string) {
    return this.speakingService.getPassageDetail(id);
  }

  @Post('passages')
  createPassage(@Body() dto: CreateSpeakingPassageDto) {
    return this.speakingService.createPassage(dto);
  }

  @Patch('passages/:id')
  updatePassage(
    @Param('id') id: string,
    @Body() dto: UpdateSpeakingPassageDto,
  ) {
    return this.speakingService.updatePassage(id, dto);
  }

  @Delete('passages/:id')
  deletePassage(@Param('id') id: string) {
    return this.speakingService.deletePassage(id);
  }

  
  @Get('sentences')
  getAllSentences(@Query('passage_id') passageId?: string) {
    return this.speakingService.getAllSentences(passageId);
  }

  @Get('sentences/:id')
  getSentenceDetail(@Param('id') id: string) {
    return this.speakingService.getSentenceDetail(id);
  }

  @Post('sentences')
  createSentence(@Body() dto: CreateSpeakingSentenceDto) {
    return this.speakingService.createSentence(dto);
  }

  @Patch('sentences/:id')
  updateSentence(
    @Param('id') id: string,
    @Body() dto: UpdateSpeakingSentenceDto,
  ) {
    return this.speakingService.updateSentence(id, dto);
  }

  @Delete('sentences/:id')
  deleteSentence(@Param('id') id: string) {
    return this.speakingService.deleteSentence(id);
  }

    // POST speaking attempt
  @UseGuards(JwtAuthGuard)
  @Post('attempts')
  createSpeakingAttempt(
    @Req() req: any,
    @Body() dto: CreateSpeakingAttemptDto,
  ) {
    return this.speakingService.createSpeakingAttempt(
      req.user.id,
      dto,
    );
  }

  // GET speaking attempts milik pengguna
  @UseGuards(JwtAuthGuard)
  @Get('attempts')
  getAllSpeakingAttempts(
    @Req() req: any,
    @Query('sentence_id') sentenceId?: string,
  ) {
    return this.speakingService.getAllSpeakingAttempts(
      req.user.id,
      sentenceId,
    );
  }
  
}
