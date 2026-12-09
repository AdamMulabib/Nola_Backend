import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class VocabularyService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllCategories() {
    return this.prisma.vocabulary_categories.findMany({
      where: {
        is_active: true,
      },
      orderBy: {
        name: 'asc',
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon_url: true,
        created_at: true,
      },
    });
  }

  async getCategoryDetail(id: string) {
    const category =
      await this.prisma.vocabulary_categories.findFirst({
        where: {
          id,
          is_active: true,
        },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          icon_url: true,
          created_at: true,
        },
      });

    if (!category) {
      throw new NotFoundException(
        'Kategori Vocabulary tidak ditemukan.',
      );
    }

    return category;
  }


    async getAllWords(categoryId?: string) {
    return this.prisma.vocabulary_words.findMany({
        where: {
        is_active: true,
        ...(categoryId && {
            category_id: categoryId,
        }),
        },
        orderBy: {
        word: 'asc',
        },
        select: {
        id: true,
        word: true,
        part_of_speech: true,
        meaning: true,
        pronunciation: true,
        example_sentence: true,
        example_translation: true,
        difficulty: true,
        audio_url: true,
        vocabulary_categories: {
            select: {
            id: true,
            name: true,
            slug: true,
            },
        },
        },
    });
    }

    async getWordDetail(id: string) {
    const word = await this.prisma.vocabulary_words.findFirst({
        where: {
        id,
        is_active: true,
        },
        select: {
        id: true,
        word: true,
        part_of_speech: true,
        meaning: true,
        pronunciation: true,
        example_sentence: true,
        example_translation: true,
        difficulty: true,
        audio_url: true,
        vocabulary_categories: {
            select: {
            id: true,
            name: true,
            slug: true,
            },
        },
        },
    });

    if (!word) {
        throw new NotFoundException('Kosakata tidak ditemukan.');
    }

    return word;
    }


    async getUserProgress(userId: string) {
    return this.prisma.user_vocabulary_progress.findMany({
        where: {
        user_id: userId,
        },
        orderBy: {
        updated_at: 'desc',
        },
        include: {
        vocabulary_words: {
            include: {
            vocabulary_categories: true,
            },
        },
        },
    });
    }

  async getWordProgress(userId: string, vocabularyId: string) {
    const progress =
        await this.prisma.user_vocabulary_progress.findUnique({
        where: {
        user_id_vocabulary_id: {
            user_id: userId,
            vocabulary_id: vocabularyId,
        },
        },
        include: {
            vocabulary_words: true,
        },
        });

    if (!progress) {
        throw new NotFoundException(
        'Progress kosakata tidak ditemukan.',
        );
    }

    return progress;
    }


  async updateWordProgress(
    userId: string,
    vocabularyId: string,
    status: string,
  ) {
    const word = await this.prisma.vocabulary_words.findFirst({
      where: {
        id: vocabularyId,
        is_active: true,
      },
    });

    if (!word) {
      throw new NotFoundException('Kosakata tidak ditemukan.');
    }

    const existing =
      await this.prisma.user_vocabulary_progress.findUnique({
        where: {
      user_id_vocabulary_id: {
          user_id: userId,
          vocabulary_id: vocabularyId,
      },
      },
      });

    const now = new Date();

    if (existing) {
      return this.prisma.user_vocabulary_progress.update({
        where: {
          id: existing.id,
        },
        data: {
          status,
          review_count: {
            increment: 1,
          },
          last_reviewed_at: now,
          mastered_at: status === 'MASTERED' ? now : null,
        },
      });
    }

    return this.prisma.user_vocabulary_progress.create({
      data: {
        user_id: userId,
        vocabulary_id: vocabularyId,
        status,
        review_count: 1,
        last_reviewed_at: now,
        mastered_at: status === 'MASTERED' ? now : null,
      },
    });
  }


  async getReviewSessions(userId: string) {
    return this.prisma.vocabulary_review_sessions.findMany({
      where: {
        user_id: userId,
      },
      orderBy: {
        review_date: 'desc',
      },
      include: {
        vocabulary_words: {
          select: {
            id: true,
            word: true,
            meaning: true,
            pronunciation: true,
          },
        },
      },
    });
  }

  async getReviewSessionDetail(userId: string, id: string) {
    const session =
      await this.prisma.vocabulary_review_sessions.findFirst({
        where: {
          id,
          user_id: userId,
        },
        include: {
          vocabulary_words: true,
        },
      });

    if (!session) {
      throw new NotFoundException(
        'Riwayat review Vocabulary tidak ditemukan.',
      );
    }

    return session;
  }

  async createReviewSession(
    userId: string,
    vocabularyId: string,
    wasCorrect: boolean,
    difficultyRating?: number,
    nextReviewAt?: string,
  ) {
    const word = await this.prisma.vocabulary_words.findFirst({
      where: {
        id: vocabularyId,
        is_active: true,
      },
    });

    if (!word) {
      throw new NotFoundException('Kosakata tidak ditemukan.');
    }

    return this.prisma.vocabulary_review_sessions.create({
      data: {
        user_id: userId,
        vocabulary_id: vocabularyId,
        was_correct: wasCorrect,
        difficulty_rating: difficultyRating,
        next_review_at: nextReviewAt
          ? new Date(nextReviewAt)
          : null,
      },
    });
  }

}
