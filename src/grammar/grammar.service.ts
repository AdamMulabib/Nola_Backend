import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class GrammarService {
  constructor(private readonly prisma: PrismaService) {}

  async getCurriculumLevels() {
    return this.prisma.curriculum_levels.findMany({
      orderBy: {
        level_number: 'asc',
      },
    });
  }

  async getGrammarLevels() {
    return this.prisma.grammar_levels.findMany({
      orderBy: {
        start_curriculum_level: 'asc',
      },
      include: {
        curriculum_levels: true,
      },
    });
  }


  async getTopics(curriculumLevel?: number) {
    return this.prisma.grammar_topics.findMany({
      where: curriculumLevel !== undefined
        ? { curriculum_level: curriculumLevel }
        : undefined,
      orderBy: {
        sequence_order: 'asc',
      },
      include: {
        curriculum_levels: true,
        grammar_materials: true,
      },
    });
  }

  async getTopicDetail(topicCode: string) {
    const topic = await this.prisma.grammar_topics.findUnique({
        where: {
        topic_code: topicCode,
        },
        include: {
        curriculum_levels: true,
        grammar_materials: true,
        },
    });

    if (!topic) {
        throw new NotFoundException('Topik Grammar tidak ditemukan.');
    }

    return topic;
    }


  async getTerms(topicCode?: string) {
    return this.prisma.grammar_terms.findMany({
      where: topicCode
        ? {
            OR: [
              {
                is_global: true,
              },
              {
                grammar_term_topics: {
                  some: {
                    grammar_topics: {
                      topic_code: topicCode,
                    },
                  },
                },
              },
            ],
          }
        : undefined,
      orderBy: {
        term: 'asc',
      },
      include: {
        grammar_term_topics: {
          include: {
            grammar_topics: true,
          },
        },
      },
    });
  }

  async getTermDetail(termCode: string) {
    const term = await this.prisma.grammar_terms.findUnique({
      where: {
        term_code: termCode,
      },
      include: {
        grammar_term_topics: {
          include: {
            grammar_topics: true,
          },
        },
      },
    });

    if (!term) {
      throw new NotFoundException('Istilah Grammar tidak ditemukan.');
    }

    return term;
  }
  
  async getQuestions(topicCode?: string, level?: number) {
    return this.prisma.grammar_questions.findMany({
      where: {
        is_active: true,
        ...(topicCode && {
          grammar_topics: {
            topic_code: topicCode,
          },
        }),
        ...(level !== undefined && {
          question_code: {
            startsWith: `L${String(level).padStart(2, '0')}Q`,
          },
        }),
      },
      orderBy: {
        created_at: 'asc',
      },
      select: {
        id: true,
        question_code: true,
        cefr: true,
        difficulty: true,
        question_type: true,
        question_text: true,
        option_a: true,
        option_b: true,
        option_c: true,
        option_d: true,
        explanation: true,
        grammar_topics: {
          select: {
            topic_code: true,
            title: true,
          },
        },
      },
    });
  }

  async getQuestionDetail(id: string) {
    const question = await this.prisma.grammar_questions.findFirst({
      where: {
        id,
        is_active: true,
      },
      select: {
        id: true,
        question_code: true,
        cefr: true,
        difficulty: true,
        question_type: true,
        question_text: true,
        option_a: true,
        option_b: true,
        option_c: true,
        option_d: true,
        explanation: true,
        grammar_topics: {
          select: {
            topic_code: true,
            title: true,
          },
        },
      },
    });

    if (!question) {
      throw new NotFoundException('Soal Grammar tidak ditemukan.');
    }

    return question;
  }
}
