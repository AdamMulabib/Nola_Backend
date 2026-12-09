import {
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { GrammarService } from './grammar.service.js';



@Controller('grammar')
export class GrammarController {
  constructor(private readonly grammarService: GrammarService) {}

    @Get('curriculum-levels')
    async getCurriculumLevels() {
        return this.grammarService.getCurriculumLevels();
    }

    @Get('levels')
    async getGrammarLevels() {
        return this.grammarService.getGrammarLevels();
    }


    @Get('topics')
    async getTopics(@Query('curriculum_level') curriculumLevel?: string) {
    const level = curriculumLevel
        ? Number(curriculumLevel)
        : undefined;

    return this.grammarService.getTopics(level);
    }

    @Get('topics/:topicCode')
    async getTopicDetail(@Param('topicCode') topicCode: string) {
    return this.grammarService.getTopicDetail(topicCode);
    }

    @Get('terms')
    async getTerms(@Query('topic_code') topicCode?: string) {
    return this.grammarService.getTerms(topicCode);
    }

    @Get('terms/:termCode')
    async getTermDetail(@Param('termCode') termCode: string) {
    return this.grammarService.getTermDetail(termCode);
    }

    @Get('questions')
    async getQuestions(
    @Query('topic_code') topicCode?: string,
    @Query('level') level?: string,
    ) {
    const questionLevel = level ? Number(level) : undefined;

    return this.grammarService.getQuestions(topicCode, questionLevel);
    }

    @Get('questions/:id')
    async getQuestionDetail(@Param('id') id: string) {
    return this.grammarService.getQuestionDetail(id);
    }
}
