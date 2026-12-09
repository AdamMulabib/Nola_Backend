import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStatistics(userId: string) {
    const [
      grammarLessons,
      speakingLessons,
      totalQuizzes,
      completedQuizzes,
      activityLogs,
    ] = await Promise.all([
      this.prisma.user_grammar_progress.count({
        where: {
          user_id: userId,
          status: {
            not: 'NOT_STARTED',
          },
        },
      }),

      this.prisma.speaking_attempts.findMany({
        where: {
          user_id: userId,
          is_passed: true,
        },
        distinct: ['sentence_id'],
        select: {
          sentence_id: true,
        },
      }),

      this.prisma.quiz_attempts.count({
        where: {
          user_id: userId,
        },
      }),

      this.prisma.quiz_attempts.count({
        where: {
          user_id: userId,
          status: 'COMPLETED',
        },
      }),

      this.prisma.learning_activity_logs.aggregate({
        where: {
          user_id: userId,
        },
        _sum: {
          duration_seconds: true,
        },
      }),
    ]);

    const totalSeconds =
      activityLogs._sum.duration_seconds ?? 0;

    return {
      lessons: grammarLessons + speakingLessons.length,
      hours: Number((totalSeconds / 3600).toFixed(1)),
      quizzes: completedQuizzes,
      quiz_attempts: totalQuizzes,
    };
  }
}