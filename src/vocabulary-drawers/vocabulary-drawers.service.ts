import { Prisma } from '@prisma/client';

import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDrawerDto } from './dto/create-drawer.dto.js';
import { UpdateDrawerDto } from './dto/update-drawer.dto.js';

@Injectable()
export class VocabularyDrawersService {
  constructor(private readonly prisma: PrismaService) {}

  // Membuat laci baru
  async createDrawer(userId: string, dto: CreateDrawerDto) {
    try {
      return await this.prisma.vocabulary_drawers.create({
        data: {
          user_id: userId,
          name: dto.name,
          description: dto.description,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Nama laci sudah digunakan.');
      }

      throw error;
    }
  }

  // Melihat semua laci milik pengguna
  async getAllDrawers(userId: string) {
    return this.prisma.vocabulary_drawers.findMany({
      where: {
        user_id: userId,
      },
      include: {
        _count: {
          select: {
            vocabulary_drawer_items: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  // Melihat detail satu laci beserta kosakatanya
  async getDrawerDetail(userId: string, drawerId: string) {
    const drawer = await this.prisma.vocabulary_drawers.findFirst({
      where: {
        id: drawerId,
        user_id: userId,
      },
      include: {
        vocabulary_drawer_items: {
          include: {
            vocabulary_words: {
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
              },
            },
          },
          orderBy: {
            created_at: 'desc',
          },
        },
      },
    });

    if (!drawer) {
      throw new NotFoundException('Laci tidak ditemukan.');
    }

    return drawer;
  }

  // Mengubah nama atau deskripsi laci
  async updateDrawer(
    userId: string,
    drawerId: string,
    dto: UpdateDrawerDto,
  ) {
    const drawer = await this.prisma.vocabulary_drawers.findFirst({
      where: {
        id: drawerId,
        user_id: userId,
      },
    });

    if (!drawer) {
      throw new NotFoundException('Laci tidak ditemukan.');
    }

    try {
      return await this.prisma.vocabulary_drawers.update({
        where: {
          id: drawerId,
        },
        data: {
          name: dto.name,
          description: dto.description,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Nama laci sudah digunakan.');
      }

      throw error;
    }
  }

  // Menghapus laci
  async deleteDrawer(userId: string, drawerId: string) {
    const drawer = await this.prisma.vocabulary_drawers.findFirst({
      where: {
        id: drawerId,
        user_id: userId,
      },
    });

    if (!drawer) {
      throw new NotFoundException('Laci tidak ditemukan.');
    }

    return this.prisma.vocabulary_drawers.delete({
      where: {
        id: drawerId,
      },
    });
  }

  // Memasukkan kosakata ke dalam laci
  async addWordToDrawer(
    userId: string,
    drawerId: string,
    vocabularyId: string,
  ) {
    const drawer = await this.prisma.vocabulary_drawers.findFirst({
      where: {
        id: drawerId,
        user_id: userId,
      },
    });

    if (!drawer) {
      throw new NotFoundException('Laci tidak ditemukan.');
    }

    const word = await this.prisma.vocabulary_words.findFirst({
      where: {
        id: vocabularyId,
        is_active: true,
      },
    });

    if (!word) {
      throw new NotFoundException('Kosakata tidak ditemukan.');
    }

    try {
      return await this.prisma.vocabulary_drawer_items.create({
        data: {
          drawer_id: drawerId,
          vocabulary_id: vocabularyId,
        },
        include: {
          vocabulary_words: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Nama laci sudah digunakan.');
      }

      throw error;
    }
  }

  // Menghapus kosakata dari laci
  async removeWordFromDrawer(
    userId: string,
    drawerId: string,
    itemId: string,
  ) {
    const item = await this.prisma.vocabulary_drawer_items.findFirst({
      where: {
        id: itemId,
        drawer_id: drawerId,
        vocabulary_drawers: {
          user_id: userId,
        },
      },
    });

    if (!item) {
      throw new NotFoundException(
        'Kosakata tidak ditemukan di dalam laci.',
      );
    }

    return this.prisma.vocabulary_drawer_items.delete({
      where: {
        id: itemId,
      },
    });
  }

  // Menandai kosakata sebagai Complete
  async completeWord(
    userId: string,
    drawerId: string,
    itemId: string,
  ) {
    const item = await this.prisma.vocabulary_drawer_items.findFirst({
      where: {
        id: itemId,
        drawer_id: drawerId,
        vocabulary_drawers: {
          user_id: userId,
        },
      },
    });

    if (!item) {
      throw new NotFoundException(
        'Kosakata tidak ditemukan di dalam laci.',
      );
    }

    return this.prisma.vocabulary_drawer_items.update({
      where: {
        id: itemId,
      },
      data: {
        is_completed: true,
        completed_at: new Date(),
      },
    });
  }

    // Mengambil daftar Vocabulary favorit pengguna
  async getFavorites(userId: string) {
    const drawer = await this.prisma.vocabulary_drawers.findUnique({
      where: {
        user_id_name: {
          user_id: userId,
          name: 'Favorites',
        },
      },
      include: {
        vocabulary_drawer_items: {
          include: {
            vocabulary_words: true,
          },
          orderBy: {
            created_at: 'desc',
          },
        },
      },
    });

    if (!drawer) {
      return [];
    }

    return drawer.vocabulary_drawer_items;
  }

  // Menambahkan atau menghapus Vocabulary dari Favorites
  async toggleFavorite(userId: string, vocabularyId: string) {
    const word = await this.prisma.vocabulary_words.findFirst({
      where: {
        id: vocabularyId,
        is_active: true,
      },
    });

    if (!word) {
      throw new NotFoundException('Kosakata tidak ditemukan.');
    }

    const drawer = await this.prisma.vocabulary_drawers.upsert({
      where: {
        user_id_name: {
          user_id: userId,
          name: 'Favorites',
        },
      },
      create: {
        user_id: userId,
        name: 'Favorites',
        description: 'Daftar kosakata favorit pengguna.',
      },
      update: {},
    });

    const existing = await this.prisma.vocabulary_drawer_items.findUnique({
      where: {
        drawer_id_vocabulary_id: {
          drawer_id: drawer.id,
          vocabulary_id: vocabularyId,
        },
      },
    });

    if (existing) {
      await this.prisma.vocabulary_drawer_items.delete({
        where: {
          id: existing.id,
        },
      });

      return {
        isFavorite: false,
        message: 'Kosakata dihapus dari Favorites.',
      };
    }

    await this.prisma.vocabulary_drawer_items.create({
      data: {
        drawer_id: drawer.id,
        vocabulary_id: vocabularyId,
      },
    });

    return {
      isFavorite: true,
      message: 'Kosakata ditambahkan ke Favorites.',
    };
  }
}
