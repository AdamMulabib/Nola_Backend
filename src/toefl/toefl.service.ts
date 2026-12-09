import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';


import { CreateToeflTestDto } from './dto/create-toefl-test.dto.js';
import { UpdateToeflTestDto } from './dto/update-toefl-test.dto.js';
import { CreateToeflQuestionDto } from './dto/create-toefl-question.dto.js';
import { UpdateToeflQuestionDto } from './dto/update-toefl-question.dto.js';
import { SubmitToeflAnswerDto } from './dto/submit-toefl-answer.dto.js';

@Injectable()
export class ToeflService {
  constructor(private readonly prisma: PrismaService) {}

  // ==========================================
  // TEST MANAGEMENT
  // ==========================================

  async findActiveTests() {
    return this.prisma.toefl_tests.findMany({
      where: {
        is_active: true,
      },
      select: {
        id: true,
        title: true,
        description: true,
        duration_minutes: true,
        passing_score: true,
        created_at: true,
        _count: {
          select: {
            toefl_questions: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  async findTestDetail(testId: string) {
    const test = await this.prisma.toefl_tests.findFirst({
      where: {
        id: testId,
        is_active: true,
      },
      select: {
        id: true,
        title: true,
        description: true,
        duration_minutes: true,
        passing_score: true,
        _count: {
          select: {
            toefl_questions: true,
          },
        },
      },
    });

    if (!test) {
      throw new NotFoundException('Paket TOEFL tidak ditemukan.');
    }

    return test;
  }

  async findAllAdminTests() {
    return this.prisma.toefl_tests.findMany({
      include: {
        _count: {
          select: {
            toefl_questions: true,
            toefl_attempts: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  async findAdminTestDetail(testId: string) {
    const test = await this.prisma.toefl_tests.findUnique({
      where: {
        id: testId,
      },
      include: {
        toefl_questions: {
          orderBy: {
            question_order: 'asc',
          },
        },
        _count: {
          select: {
            toefl_attempts: true,
          },
        },
      },
    });

    if (!test) {
      throw new NotFoundException('Paket TOEFL tidak ditemukan.');
    }

    return test;
  }

  async createTest(dto: CreateToeflTestDto) {
    return this.prisma.toefl_tests.create({
      data: {
        title: dto.title,
        description: dto.description,
        duration_minutes: dto.duration_minutes,
        passing_score: dto.passing_score,
        is_active: dto.is_active ?? true,
      },
    });
  }

  async updateTest(testId: string, dto: UpdateToeflTestDto) {
    const test = await this.prisma.toefl_tests.findUnique({
      where: {
        id: testId,
      },
    });

    if (!test) {
      throw new NotFoundException('Paket TOEFL tidak ditemukan.');
    }

    return this.prisma.toefl_tests.update({
      where: {
        id: testId,
      },
      data: dto,
    });
  }

  async deleteTest(testId: string) {
    const test = await this.prisma.toefl_tests.findUnique({
      where: {
        id: testId,
      },
    });

    if (!test) {
      throw new NotFoundException('Paket TOEFL tidak ditemukan.');
    }

    await this.prisma.toefl_tests.update({
      where: {
        id: testId,
      },
      data: {
        is_active: false,
      },
    });

    return {
      message: 'Paket TOEFL berhasil dinonaktifkan.',
    };
  }

  // ==========================================
  // QUESTION MANAGEMENT
  // ==========================================

  async createQuestion(
    testId: string,
    dto: CreateToeflQuestionDto,
  ) {
    const test = await this.prisma.toefl_tests.findUnique({
      where: {
        id: testId,
      },
    });

    if (!test) {
      throw new NotFoundException('Paket TOEFL tidak ditemukan.');
    }

    if (!test.is_active) {
      throw new BadRequestException(
        'Tidak dapat menambahkan soal ke paket yang nonaktif.',
      );
    }

    const existingOrder = await this.prisma.toefl_questions.findFirst({
      where: {
        test_id: testId,
        question_order: dto.question_order,
      },
    });

    if (existingOrder) {
      throw new ConflictException(
        'Nomor urutan soal sudah digunakan.',
      );
    }

    return this.prisma.toefl_questions.create({
      data: {
        test_id: testId,
        question_text: dto.question_text,
        option_a: dto.option_a,
        option_b: dto.option_b,
        option_c: dto.option_c,
        option_d: dto.option_d,
        correct_option: dto.correct_option,
        explanation: dto.explanation,
        question_order: dto.question_order,
        points: dto.points ?? 1,
      },
    });
  }

  async updateQuestion(
    questionId: string,
    dto: UpdateToeflQuestionDto,
  ) {
    const question = await this.prisma.toefl_questions.findUnique({
      where: {
        id: questionId,
      },
    });

    if (!question) {
      throw new NotFoundException('Soal TOEFL tidak ditemukan.');
    }

    if (dto.question_order !== undefined) {
      const existingOrder = await this.prisma.toefl_questions.findFirst({
        where: {
          test_id: question.test_id,
          question_order: dto.question_order,
          NOT: {
            id: questionId,
          },
        },
      });

      if (existingOrder) {
        throw new ConflictException(
          'Nomor urutan soal sudah digunakan.',
        );
      }
    }

    return this.prisma.toefl_questions.update({
      where: {
        id: questionId,
      },
      data: dto,
    });
  }

  async deleteQuestion(questionId: string) {
    const question = await this.prisma.toefl_questions.findUnique({
      where: {
        id: questionId,
      },
      include: {
        _count: {
          select: {
            toefl_attempt_answers: true,
          },
        },
      },
    });

    if (!question) {
      throw new NotFoundException('Soal TOEFL tidak ditemukan.');
    }

    if (question._count.toefl_attempt_answers > 0) {
      throw new ConflictException(
        'Soal sudah digunakan dalam percobaan tes dan tidak dapat dihapus.',
      );
    }

    await this.prisma.toefl_questions.delete({
      where: {
        id: questionId,
      },
    });

    return {
      message: 'Soal TOEFL berhasil dihapus.',
    };
  }

  // ==========================================
  // START TEST
  // ==========================================

  async startTest(userId: string, testId: string) {
    const test = await this.prisma.toefl_tests.findFirst({
      where: {
        id: testId,
        is_active: true,
      },
      include: {
        toefl_questions: {
          orderBy: {
            question_order: 'asc',
          },
        },
      },
    });

    if (!test) {
      throw new NotFoundException(
        'Paket TOEFL tidak ditemukan atau tidak aktif.',
      );
    }

    if (test.toefl_questions.length === 0) {
      throw new BadRequestException(
        'Paket TOEFL belum memiliki soal.',
      );
    }

    const previousAttempts = await this.prisma.toefl_attempts.aggregate({
      where: {
        user_id: userId,
        test_id: testId,
      },
      _max: {
        attempt_number: true,
      },
    });

    const attemptNumber =
      (previousAttempts._max.attempt_number ?? 0) + 1;

    const startedAt = new Date();

    const expiresAt = new Date(
      startedAt.getTime() + test.duration_minutes * 60 * 1000,
    );

    const attempt = await this.prisma.$transaction(async (tx) => {
      const newAttempt = await tx.toefl_attempts.create({
        data: {
          user_id: userId,
          test_id: testId,
          attempt_number: attemptNumber,
          total_questions: test.toefl_questions.length,
          status: 'IN_PROGRESS',
          started_at: startedAt,
          expires_at: expiresAt,
        },
      });

      await tx.toefl_attempt_answers.createMany({
        data: test.toefl_questions.map((question) => ({
          attempt_id: newAttempt.id,
          question_id: question.id,
        })),
      });

      return newAttempt;
    });

    return {
      message: 'Tes TOEFL berhasil dimulai.',
      attempt: {
        id: attempt.id,
        test_id: test.id,
        test_title: test.title,
        attempt_number: attempt.attempt_number,
        status: attempt.status,
        total_questions: attempt.total_questions,
        started_at: attempt.started_at,
        expires_at: attempt.expires_at,
      },
      questions: test.toefl_questions.map((question) => ({
        id: question.id,
        question_order: question.question_order,
        question_text: question.question_text,
        option_a: question.option_a,
        option_b: question.option_b,
        option_c: question.option_c,
        option_d: question.option_d,
        points: question.points,
      })),
    };
  }

  // ==========================================
  // GET QUESTIONS DURING TEST
  // ==========================================

  async getAttemptQuestions(userId: string, attemptId: string) {
    const attempt = await this.prisma.toefl_attempts.findFirst({
      where: {
        id: attemptId,
        user_id: userId,
      },
      include: {
        toefl_attempt_answers: {
          include: {
            toefl_questions: true,
          },
        },
      },
    });

    if (!attempt) {
      throw new NotFoundException('Percobaan TOEFL tidak ditemukan.');
    }

    if (attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException(
        'Tes sudah selesai dan tidak dapat dikerjakan kembali.',
      );
    }

    if (attempt.expires_at && new Date() >= attempt.expires_at) {
      await this.finishAttempt(attemptId);

      throw new BadRequestException(
        'Waktu tes telah habis. Jawaban yang tersimpan sudah dinilai.',
      );
    }

    return {
      attempt_id: attempt.id,
      status: attempt.status,
      started_at: attempt.started_at,
      expires_at: attempt.expires_at,
      questions: attempt.toefl_attempt_answers
        .sort(
          (a, b) =>
            a.toefl_questions.question_order -
            b.toefl_questions.question_order,
        )
        .map((answer) => ({
          question_id: answer.question_id,
          question_order: answer.toefl_questions.question_order,
          question_text: answer.toefl_questions.question_text,
          option_a: answer.toefl_questions.option_a,
          option_b: answer.toefl_questions.option_b,
          option_c: answer.toefl_questions.option_c,
          option_d: answer.toefl_questions.option_d,
          user_answer: answer.user_answer,
        })),
    };
  }

  // ==========================================
  // SUBMIT ANSWERS
  // ==========================================

  async submitAnswers(
    userId: string,
    attemptId: string,
    dto: SubmitToeflAnswerDto,
  ) {
    const attempt = await this.prisma.toefl_attempts.findFirst({
      where: {
        id: attemptId,
        user_id: userId,
      },
    });

    if (!attempt) {
      throw new NotFoundException('Percobaan TOEFL tidak ditemukan.');
    }

    if (attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException(
        'Tes ini sudah pernah diselesaikan.',
      );
    }

    if (attempt.expires_at && new Date() >= attempt.expires_at) {
      await this.finishAttempt(attemptId);

      throw new BadRequestException(
        'Waktu tes telah habis. Jawaban yang tersimpan sudah dinilai.',
      );
    }

    const questionIds = dto.answers.map(
      (answer) => answer.question_id,
    );

    if (new Set(questionIds).size !== questionIds.length) {
      throw new BadRequestException(
        'Terdapat soal yang dikirim lebih dari satu kali.',
      );
    }

    const existingAnswers =
      await this.prisma.toefl_attempt_answers.findMany({
        where: {
          attempt_id: attemptId,
        },
        select: {
          question_id: true,
        },
      });

    const allowedQuestionIds = new Set(
      existingAnswers.map((answer) => answer.question_id),
    );

    for (const answer of dto.answers) {
      if (!allowedQuestionIds.has(answer.question_id)) {
        throw new BadRequestException(
          'Terdapat soal yang bukan bagian dari percobaan ini.',
        );
      }
    }

    await this.prisma.$transaction(async (tx) => {
      for (const answer of dto.answers) {
        await tx.toefl_attempt_answers.updateMany({
          where: {
            attempt_id: attemptId,
            question_id: answer.question_id,
          },
          data: {
            user_answer: answer.answer ?? null,
            answered_at: new Date(),
          },
        });
      }
    });

    return this.finishAttempt(attemptId);
  }

  // ==========================================
  // AUTO SCORING
  // ==========================================

  private async finishAttempt(attemptId: string) {
    return this.prisma.$transaction(async (tx) => {
      const attempt = await tx.toefl_attempts.findUnique({
        where: {
          id: attemptId,
        },
        include: {
          toefl_attempt_answers: {
            include: {
              toefl_questions: true,
            },
          },
          toefl_tests: true,
        },
      });

      if (!attempt) {
        throw new NotFoundException(
          'Percobaan TOEFL tidak ditemukan.',
        );
      }

      if (attempt.status !== 'IN_PROGRESS') {
        return {
          message: 'Tes sudah selesai sebelumnya.',
          score: attempt.score,
          status: attempt.status,
        };
      }

      let correctAnswers = 0;
      let wrongAnswers = 0;
      let totalPoints = 0;
      let earnedPoints = 0;

      for (const answer of attempt.toefl_attempt_answers) {
        const question = answer.toefl_questions;

        const points = Number(question.points);
        totalPoints += points;

        const isCorrect =
          answer.user_answer !== null &&
          answer.user_answer === question.correct_option;

        if (isCorrect) {
          correctAnswers++;
          earnedPoints += points;
        } else {
          wrongAnswers++;
        }

        await tx.toefl_attempt_answers.updateMany({
          where: {
            id: answer.id,
          },
          data: {
            is_correct: isCorrect,
            points_earned: isCorrect ? points : 0,
          },
        });
      }

      const score =
        totalPoints > 0
          ? Number(((earnedPoints / totalPoints) * 100).toFixed(2))
          : 0;

      const completedAt = new Date();

      const updatedAttempt = await tx.toefl_attempts.update({
        where: {
          id: attemptId,
        },
        data: {
          score,
          total_questions: attempt.toefl_attempt_answers.length,
          correct_answers: correctAnswers,
          wrong_answers: wrongAnswers,
          status: 'COMPLETED',
          completed_at: completedAt,
        },
      });

      return {
        message: 'Tes TOEFL berhasil diselesaikan.',
        result: {
          attempt_id: updatedAttempt.id,
          test_title: attempt.toefl_tests.title,
          attempt_number: updatedAttempt.attempt_number,
          score,
          passing_score: Number(attempt.toefl_tests.passing_score),
          passed:
            score >= Number(attempt.toefl_tests.passing_score),
          total_questions: updatedAttempt.total_questions,
          correct_answers: correctAnswers,
          wrong_answers: wrongAnswers,
          status: updatedAttempt.status,
          started_at: updatedAttempt.started_at,
          completed_at: updatedAttempt.completed_at,
        },
      };
    });
  }

  // ==========================================
  // TEST RESULT
  // ==========================================

  async getAttemptResult(userId: string, attemptId: string) {
    const attempt = await this.prisma.toefl_attempts.findFirst({
      where: {
        id: attemptId,
        user_id: userId,
      },
    });

    if (!attempt) {
      throw new NotFoundException('Percobaan TOEFL tidak ditemukan.');
    }

    if (
      attempt.status === 'IN_PROGRESS' &&
      attempt.expires_at &&
      new Date() >= attempt.expires_at
    ) {
      await this.finishAttempt(attemptId);
    }

    const result = await this.prisma.toefl_attempts.findUnique({
      where: {
        id: attemptId,
      },
      include: {
        toefl_tests: true,
        toefl_attempt_answers: {
          include: {
            toefl_questions: true,
          },
        },
      },
    });

    if (!result) {
      throw new NotFoundException('Hasil tes tidak ditemukan.');
    }

    if (result.status === 'IN_PROGRESS') {
      return {
        attempt_id: result.id,
        status: result.status,
        started_at: result.started_at,
        expires_at: result.expires_at,
        message: 'Tes masih berlangsung.',
      };
    }

    const score = Number(result.score ?? 0);
    const passingScore = Number(result.toefl_tests.passing_score);

    return {
      attempt_id: result.id,
      test_title: result.toefl_tests.title,
      attempt_number: result.attempt_number,
      score,
      passing_score: passingScore,
      passed: score >= passingScore,
      total_questions: result.total_questions,
      correct_answers: result.correct_answers,
      wrong_answers: result.wrong_answers,
      status: result.status,
      started_at: result.started_at,
      completed_at: result.completed_at,
      answers: result.toefl_attempt_answers
        .sort(
          (a, b) =>
            a.toefl_questions.question_order -
            b.toefl_questions.question_order,
        )
        .map((answer) => ({
          question_id: answer.question_id,
          question_text: answer.toefl_questions.question_text,
          options: {
            A: answer.toefl_questions.option_a,
            B: answer.toefl_questions.option_b,
            C: answer.toefl_questions.option_c,
            D: answer.toefl_questions.option_d,
          },
          user_answer: answer.user_answer,
          correct_option: answer.toefl_questions.correct_option,
          is_correct: answer.is_correct,
          points_earned: answer.points_earned,
          explanation: answer.toefl_questions.explanation,
        })),
    };
  }

  // ==========================================
  // USER TEST HISTORY
  // ==========================================

  async getUserHistory(userId: string) {
    const attempts = await this.prisma.toefl_attempts.findMany({
      where: {
        user_id: userId,
      },
      include: {
        toefl_tests: {
          select: {
            title: true,
            passing_score: true,
          },
        },
      },
      orderBy: {
        started_at: 'desc',
      },
    });

    return attempts.map((attempt) => ({
      attempt_id: attempt.id,
      test_id: attempt.test_id,
      test_title: attempt.toefl_tests.title,
      attempt_number: attempt.attempt_number,
      score:
        attempt.score === null ? null : Number(attempt.score),
      passing_score: Number(attempt.toefl_tests.passing_score),
      passed:
        attempt.score === null
          ? null
          : Number(attempt.score) >=
            Number(attempt.toefl_tests.passing_score),
      total_questions: attempt.total_questions,
      correct_answers: attempt.correct_answers,
      wrong_answers: attempt.wrong_answers,
      status: attempt.status,
      started_at: attempt.started_at,
      completed_at: attempt.completed_at,
      expires_at: attempt.expires_at,
    }));
  }
}