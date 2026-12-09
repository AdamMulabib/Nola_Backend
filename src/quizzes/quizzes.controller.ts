
import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { QuizzesService } from './quizzes.service.js';

@Controller('quizzes')
export class QuizzesController {
  constructor(
    private readonly quizzesService: QuizzesService,
  ) {}

  @Get()
  async getAllQuizzes(
    @Query('topic_code') topicCode?: string,
  ) {
    return this.quizzesService.getAllQuizzes(topicCode);
  }

  // GET riwayat pengerjaan kuis milik user
  @UseGuards(JwtAuthGuard)
  @Get('my-attempts')
  async getMyQuizAttempts(@Req() req: any) {
    return this.quizzesService.getMyQuizAttempts(
      req.user.id,
    );
  }

  // GET detail riwayat pengerjaan kuis
  @UseGuards(JwtAuthGuard)
  @Get('my-attempts/:id')
  async getQuizAttemptDetail(
    @Req() req: any,
    @Param('id') id: string,
  ) {
    return this.quizzesService.getQuizAttemptDetail(
      req.user.id,
      id,
    );
  }

  // POST memulai pengerjaan kuis
  @UseGuards(JwtAuthGuard)
  @Post('start')
  async startQuizAttempt(
    @Req() req: any,
    @Body('quiz_id') quizId: string,
  ) {
    if (!quizId || typeof quizId !== 'string') {
      throw new BadRequestException(
        'quiz_id wajib dikirim.',
      );
    }

    return this.quizzesService.startQuizAttempt(
      req.user.id,
      quizId,
    );
  }

  // GET detail kuis
  @Get(':id')
  async getQuizDetail(@Param('id') id: string) {
    return this.quizzesService.getQuizDetail(id);
  }

  // GET daftar pertanyaan kuis
  @Get(':id/questions')
  async getQuizQuestions(@Param('id') quizId: string) {
    return this.quizzesService.getQuizQuestions(quizId);
  }

  // GET detail pertanyaan kuis
  @Get(':id/questions/:questionId')
  async getQuizQuestion(
    @Param('id') quizId: string,
    @Param('questionId') questionId: string,
  ) {
    return this.quizzesService.getQuizQuestion(
      quizId,
      questionId,
    );
  }
}
