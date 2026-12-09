
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';


@Injectable()
export class QuizzesService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllQuizzes(topicCode?: string) {
    return this.prisma.quizzes.findMany({
      where: {
        is_active: true,
        ...(topicCode && {
          grammar_topics: {
            topic_code: topicCode,
          },
        }),
      },
      orderBy: {
        created_at: 'asc',
      },
      select: {
        id: true,
        title: true,
        description: true,
        passing_score: true,
        time_limit_seconds: true,
        created_at: true,
        grammar_topics: {
          select: {
            topic_code: true,
            title: true,
          },
        },
      },
    });
  }

  async getQuizDetail(id: string) {
    const quiz = await this.prisma.quizzes.findFirst({
      where: {
        id,
        is_active: true,
      },
      select: {
        id: true,
        title: true,
        description: true,
        passing_score: true,
        time_limit_seconds: true,
        created_at: true,
        grammar_topics: {
          select: {
            topic_code: true,
            title: true,
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Kuis tidak ditemukan.');
    }

    return quiz;
  }

  async getQuizQuestions(quizId: string) {
    return this.prisma.quiz_questions.findMany({
      where: {
        quiz_id: quizId,
      },
      orderBy: {
        question_order: 'asc',
      },
      select: {
        quiz_id: true,
        question_id: true,
        question_order: true,
        points: true,
        grammar_questions: {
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
          },
        },
      },
    });
  }

  async getQuizQuestion(quizId: string, questionId: string) {
    const data = await this.prisma.quiz_questions.findUnique({
      where: {
        quiz_id_question_id: {
          quiz_id: quizId,
          question_id: questionId,
        },
      },
      select: {
        quiz_id: true,
        question_id: true,
        question_order: true,
        points: true,
        grammar_questions: {
          select: {
            id: true,
            question_code: true,
            question_text: true,
            question_type: true,
            difficulty: true,
            option_a: true,
            option_b: true,
            option_c: true,
            option_d: true,
            explanation: true,
          },
        },
      },
    });

    if (!data) {
      throw new NotFoundException('Soal kuis tidak ditemukan.');
    }

    return data;
  }

  async startQuizAttempt(userId: string, quizId: string) {
    const quiz = await this.prisma.quizzes.findFirst({
      where: {
        id: quizId,
        is_active: true,
      },
      select: {
        id: true,
        title: true,
        _count: {
          select: {
            quiz_questions: true,
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Kuis tidak ditemukan.');
    }

    if (quiz._count.quiz_questions === 0) {
      throw new BadRequestException(
        'Kuis belum memiliki soal.',
      );
    }

    const lastAttempt = await this.prisma.quiz_attempts.findFirst({
      where: {
        user_id: userId,
        quiz_id: quizId,
      },
      orderBy: {
        attempt_number: 'desc',
      },
    });

    const attemptNumber = lastAttempt
      ? lastAttempt.attempt_number + 1
      : 1;

    return this.prisma.quiz_attempts.create({
      data: {
        user_id: userId,
        quiz_id: quizId,
        attempt_number: attemptNumber,
        total_questions: quiz._count.quiz_questions,
        status: 'IN_PROGRESS',
      },
      select: {
        id: true,
        quiz_id: true,
        attempt_number: true,
        total_questions: true,
        status: true,
        started_at: true,
        quizzes: {
          select: {
            title: true,
          },
        },
      },
    });
  }

  async getMyQuizAttempts(userId: string) {
    return this.prisma.quiz_attempts.findMany({
      where: {
        user_id: userId,
      },
      orderBy: {
        started_at: 'desc',
      },
      select: {
        id: true,
        quiz_id: true,
        attempt_number: true,
        score: true,
        total_questions: true,
        correct_answers: true,
        wrong_answers: true,
        status: true,
        started_at: true,
        completed_at: true,
        quizzes: {
          select: {
            title: true,
          },
        },
      },
    });
  }

  async getQuizAttemptDetail(userId: string, id: string) {
    const attempt = await this.prisma.quiz_attempts.findFirst({
      where: {
        id,
        user_id: userId,
      },
      select: {
        id: true,
        quiz_id: true,
        attempt_number: true,
        score: true,
        total_questions: true,
        correct_answers: true,
        wrong_answers: true,
        status: true,
        started_at: true,
        completed_at: true,
        quizzes: {
          select: {
            title: true,
            passing_score: true,
          },
        },
      },
    });

    if (!attempt) {
      throw new NotFoundException(
        'Riwayat pengerjaan kuis tidak ditemukan.',
      );
    }

    return attempt;
  }
}
