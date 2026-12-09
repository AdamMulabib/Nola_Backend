import {
  Controller,
  Get,
  Param,
  Query,
  Patch,
  Post,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { UpdateVocabularyProgressDto } from './dto/update-vocabulary-progress.dto.js';
import { VocabularyService } from './vocabulary.service.js';
import { CreateReviewSessionDto } from './dto/create-review-session.dto.js';


@Controller('vocabulary')
export class VocabularyController {
  constructor(
        private readonly vocabularyService: VocabularyService,
    ) {}

    @Get('categories')
    async getAllCategories() {
        return this.vocabularyService.getAllCategories();
    }

    @Get('categories/:id')
    async getCategoryDetail(@Param('id') id: string) {
        return this.vocabularyService.getCategoryDetail(id);
    }

    @Get('words')
    async getAllWords(@Query('category_id') categoryId?: string) {
    return this.vocabularyService.getAllWords(categoryId);
    }

    @Get('words/:id')
    async getWordDetail(@Param('id') id: string) {
    return this.vocabularyService.getWordDetail(id);
    }

    @UseGuards(JwtAuthGuard)
    @Get('progress')
    async getUserProgress(@Req() req: any) {
    return this.vocabularyService.getUserProgress(req.user.id);
    }

    @UseGuards(JwtAuthGuard)
    @Get('progress/:vocabularyId')
    async getWordProgress(
    @Req() req: any,
    @Param('vocabularyId') vocabularyId: string,
    ) {
    return this.vocabularyService.getWordProgress(
        req.user.id,
        vocabularyId,
    );
    }

    @UseGuards(JwtAuthGuard)
    @Patch('progress/:vocabularyId')
    async updateWordProgress(
    @Req() req: any,
    @Param('vocabularyId') vocabularyId: string,
    @Body() dto: UpdateVocabularyProgressDto,
    ) {
    return this.vocabularyService.updateWordProgress(
        req.user.id,
        vocabularyId,
        dto.status,
    );
    }


    @UseGuards(JwtAuthGuard)
    @Get('review-sessions')
    async getReviewSessions(@Req() req: any) {
    return this.vocabularyService.getReviewSessions(req.user.id);
    }

    @UseGuards(JwtAuthGuard)
    @Get('review-sessions/:id')
    async getReviewSessionDetail(
    @Req() req: any,
    @Param('id') id: string,
    ) {
    return this.vocabularyService.getReviewSessionDetail(
        req.user.id,
        id,
    );
    }

    @UseGuards(JwtAuthGuard)
    @Post('review-sessions')
    async createReviewSession(
    @Req() req: any,
    @Body() dto: CreateReviewSessionDto,
    ) {
    return this.vocabularyService.createReviewSession(
        req.user.id,
        dto.vocabulary_id,
        dto.was_correct,
        dto.difficulty_rating,
        dto.next_review_at,
    );
    }

}
