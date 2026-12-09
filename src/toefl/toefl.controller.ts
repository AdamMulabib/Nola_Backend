import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';

import { ToeflService } from './toefl.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

import { CreateToeflTestDto } from './dto/create-toefl-test.dto.js';
import { UpdateToeflTestDto } from './dto/update-toefl-test.dto.js';
import { CreateToeflQuestionDto } from './dto/create-toefl-question.dto.js';
import { UpdateToeflQuestionDto } from './dto/update-toefl-question.dto.js';
import { SubmitToeflAnswerDto } from './dto/submit-toefl-answer.dto.js';

@Controller('toefl')
@UseGuards(JwtAuthGuard)
export class ToeflController {
  constructor(private readonly toeflService: ToeflService) {}

  private checkAdmin(req: any) {
    if (
      !['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)
    ) {
      throw new ForbiddenException(
        'Hanya ADMIN atau SUPER_ADMIN yang dapat mengakses fitur ini.',
      );
    }
  }

  // ==========================================
  // USER: TEST LIST
  // ==========================================

  @Get('tests')
  findActiveTests() {
    return this.toeflService.findActiveTests();
  }

  @Get('tests/:testId')
  findTestDetail(
    @Param('testId', new ParseUUIDPipe()) testId: string,
  ) {
    return this.toeflService.findTestDetail(testId);
  }

  // ==========================================
  // ADMIN: TEST MANAGEMENT
  // ==========================================

  @Get('admin/tests')
  findAllAdminTests(@Req() req: any) {
    this.checkAdmin(req);

    return this.toeflService.findAllAdminTests();
  }

  @Get('admin/tests/:testId')
  findAdminTestDetail(
    @Req() req: any,
    @Param('testId', new ParseUUIDPipe()) testId: string,
  ) {
    this.checkAdmin(req);

    return this.toeflService.findAdminTestDetail(testId);
  }

  @Post('admin/tests')
  createTest(
    @Req() req: any,
    @Body() dto: CreateToeflTestDto,
  ) {
    this.checkAdmin(req);

    return this.toeflService.createTest(dto);
  }

  @Patch('admin/tests/:testId')
  updateTest(
    @Req() req: any,
    @Param('testId', new ParseUUIDPipe()) testId: string,
    @Body() dto: UpdateToeflTestDto,
  ) {
    this.checkAdmin(req);

    return this.toeflService.updateTest(testId, dto);
  }

  @Delete('admin/tests/:testId')
  deleteTest(
    @Req() req: any,
    @Param('testId', new ParseUUIDPipe()) testId: string,
  ) {
    this.checkAdmin(req);

    return this.toeflService.deleteTest(testId);
  }

  // ==========================================
  // ADMIN: QUESTION MANAGEMENT
  // ==========================================

  @Post('admin/tests/:testId/questions')
  createQuestion(
    @Req() req: any,
    @Param('testId', new ParseUUIDPipe()) testId: string,
    @Body() dto: CreateToeflQuestionDto,
  ) {
    this.checkAdmin(req);

    return this.toeflService.createQuestion(testId, dto);
  }

  @Patch('admin/questions/:questionId')
  updateQuestion(
    @Req() req: any,
    @Param('questionId', new ParseUUIDPipe()) questionId: string,
    @Body() dto: UpdateToeflQuestionDto,
  ) {
    this.checkAdmin(req);

    return this.toeflService.updateQuestion(questionId, dto);
  }

  @Delete('admin/questions/:questionId')
  deleteQuestion(
    @Req() req: any,
    @Param('questionId', new ParseUUIDPipe()) questionId: string,
  ) {
    this.checkAdmin(req);

    return this.toeflService.deleteQuestion(questionId);
  }

  // ==========================================
  // USER: TEST EXECUTION
  // ==========================================

  @Post('tests/:testId/start')
  startTest(
    @Req() req: any,
    @Param('testId', new ParseUUIDPipe()) testId: string,
  ) {
    return this.toeflService.startTest(req.user.id, testId);
  }

  @Get('attempts/:attemptId/questions')
  getAttemptQuestions(
    @Req() req: any,
    @Param('attemptId', new ParseUUIDPipe()) attemptId: string,
  ) {
    return this.toeflService.getAttemptQuestions(
      req.user.id,
      attemptId,
    );
  }

  @Post('attempts/:attemptId/submit')
  submitAnswers(
    @Req() req: any,
    @Param('attemptId', new ParseUUIDPipe()) attemptId: string,
    @Body() dto: SubmitToeflAnswerDto,
  ) {
    return this.toeflService.submitAnswers(
      req.user.id,
      attemptId,
      dto,
    );
  }

  @Get('attempts/:attemptId/result')
  getAttemptResult(
    @Req() req: any,
    @Param('attemptId', new ParseUUIDPipe()) attemptId: string,
  ) {
    return this.toeflService.getAttemptResult(
      req.user.id,
      attemptId,
    );
  }

  @Get('history')
  getUserHistory(@Req() req: any) {
    return this.toeflService.getUserHistory(req.user.id);
  }
}