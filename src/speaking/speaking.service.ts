
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateSpeakingPassageDto } from './dto/create-speaking-passage.dto.js';
import { UpdateSpeakingPassageDto } from './dto/update-speaking-passage.dto.js';
import { CreateSpeakingSentenceDto } from './dto/create-speaking-sentence.dto.js';
import { UpdateSpeakingSentenceDto } from './dto/update-speaking-sentence.dto.js';
import { CreateSpeakingAttemptDto } from './dto/create-speaking-attempt.dto.js';

@Injectable()
export class SpeakingService {
  constructor(private prisma: PrismaService) {}

  // GET semua passage
  async getAllPassages() {
    return this.prisma.speaking_passages.findMany({
      orderBy: { created_at: 'desc' },
    });
  }

  // GET detail passage beserta semua sentences
  async getPassageDetail(id: string) {
    const passage = await this.prisma.speaking_passages.findUnique({
      where: { id },
      include: {
        speaking_sentences: {
          orderBy: {
            sentence_order: 'asc',
          },
        },
      },
    });

    if (!passage) {
      throw new NotFoundException('Speaking passage tidak ditemukan');
    }

    return passage;
  }

  // POST passage baru
  async createPassage(dto: CreateSpeakingPassageDto) {
    return this.prisma.speaking_passages.create({
      data: {
        title: dto.title,
        description: dto.description,
        difficulty: dto.difficulty,
        category: dto.category,
        is_active: dto.is_active,
        passing_score: dto.passing_score,
      },
    });
  }

  // PATCH passage
  async updatePassage(id: string, dto: UpdateSpeakingPassageDto) {
    await this.getPassageDetail(id);

    return this.prisma.speaking_passages.update({
      where: { id },
      data: dto,
    });
  }

  // DELETE passage
  async deletePassage(id: string) {
    await this.getPassageDetail(id);

    return this.prisma.speaking_passages.delete({
      where: { id },
    });
  }

  // GET semua sentences
  async getAllSentences(passageId?: string) {
    return this.prisma.speaking_sentences.findMany({
      where: passageId ? { passage_id: passageId } : {},
      orderBy: [
        { passage_id: 'asc' },
        { sentence_order: 'asc' },
      ],
      include: {
        speaking_passages: {
          select: {
            id: true,
            title: true,
            difficulty: true,
          },
        },
      },
    });
  }

  // GET detail sentence
  async getSentenceDetail(id: string) {
    const sentence = await this.prisma.speaking_sentences.findUnique({
      where: { id },
      include: {
        speaking_passages: {
          select: {
            id: true,
            title: true,
            difficulty: true,
          },
        },
      },
    });

    if (!sentence) {
      throw new NotFoundException('Speaking sentence tidak ditemukan');
    }

    return sentence;
  }

  // POST sentence baru
  async createSentence(dto: CreateSpeakingSentenceDto) {
    const passage = await this.prisma.speaking_passages.findUnique({
      where: { id: dto.passage_id },
    });

    if (!passage) {
      throw new NotFoundException('Speaking passage tidak ditemukan');
    }

    return this.prisma.speaking_sentences.create({
      data: {
        passage_id: dto.passage_id,
        sentence_text: dto.sentence_text,
        translation_id: dto.translation_id,
        audio_url: dto.audio_url,
        sentence_order: dto.sentence_order,
      },
    });
  }

  // PATCH sentence
  async updateSentence(id: string, dto: UpdateSpeakingSentenceDto) {
    await this.getSentenceDetail(id);

    return this.prisma.speaking_sentences.update({
      where: { id },
      data: dto,
    });
  }

  // DELETE sentence
  async deleteSentence(id: string) {
    await this.getSentenceDetail(id);

    return this.prisma.speaking_sentences.delete({
      where: { id },
    });
  }

  // POST speaking attempt
  async createSpeakingAttempt(
    userId: string,
    dto: CreateSpeakingAttemptDto,
  ) {
    const sentence = await this.prisma.speaking_sentences.findUnique({
      where: { id: dto.sentence_id },
      include: {
        speaking_passages: true,
      },
    });

    if (!sentence) {
      throw new NotFoundException('Speaking sentence tidak ditemukan');
    }

    // Mengambil nomor percobaan terakhir pengguna
    const lastAttempt = await this.prisma.speaking_attempts.findFirst({
      where: {
        user_id: userId,
        sentence_id: dto.sentence_id,
      },
      orderBy: {
        attempt_number: 'desc',
      },
    });

    const attemptNumber = lastAttempt
      ? lastAttempt.attempt_number + 1
      : 1;

    // Menentukan kelulusan berdasarkan passing score passage
    const isPassed =
      dto.overall_score !== undefined &&
      dto.overall_score >= Number(sentence.speaking_passages.passing_score);

    return this.prisma.speaking_attempts.create({
      data: {
        user_id: userId,
        sentence_id: dto.sentence_id,
        attempt_number: attemptNumber,
        audio_url: dto.audio_url,
        transcript: dto.transcript,
        pronunciation_score: dto.pronunciation_score,
        accuracy_score: dto.accuracy_score,
        fluency_score: dto.fluency_score,
        overall_score: dto.overall_score,
        feedback: dto.feedback,
        is_passed: isPassed,
      },
    });
  }

  // GET semua speaking attempts milik pengguna
  async getAllSpeakingAttempts(userId: string, sentenceId?: string) {
    return this.prisma.speaking_attempts.findMany({
      where: {
        user_id: userId,
        ...(sentenceId ? { sentence_id: sentenceId } : {}),
      },
      orderBy: {
        created_at: 'desc',
      },
      include: {
        speaking_sentences: {
          select: {
            id: true,
            sentence_text: true,
            passage_id: true,
          },
        },
      },
    });
  }

}
