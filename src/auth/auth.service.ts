
import {
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import { PrismaService } from '../prisma/prisma.service.js';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto.js';

@Injectable()
export class AuthService {
  private googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
  );

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async googleLogin(idToken: string) {
    if (!process.env.GOOGLE_CLIENT_ID) {
      throw new InternalServerErrorException(
        'Google Client ID belum dikonfigurasi.',
      );
    }

    if (!idToken) {
      throw new UnauthorizedException('Google ID Token wajib diisi.');
    }

    let payload;

    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      payload = ticket.getPayload();
      
    } catch (error) {
    console.error('Google verification error:', error);

    throw new UnauthorizedException(
      'Google ID Token tidak valid.',
    );
  }

    if (
      !payload ||
      !payload.sub ||
      !payload.email ||
      payload.email_verified !== true
    ) {
      throw new UnauthorizedException(
        'Akun Google tidak valid atau email belum terverifikasi.',
      );
    }

    let user = await this.prisma.users.findUnique({
      where: {
        google_id: payload.sub,
      },
      include: {
        roles: true,
        user_profiles: true,
      },
    });

    if (!user) {
      const existingEmail = await this.prisma.users.findUnique({
        where: {
          email: payload.email,
        },
      });

      if (existingEmail) {
        throw new ConflictException(
          'Email sudah terdaftar dengan akun Google lain.',
        );
      }

      const userRole = await this.prisma.roles.findUnique({
        where: {
          name: 'USER',
        },
      });

      if (!userRole) {
        throw new InternalServerErrorException(
          'Role USER belum tersedia di database.',
        );
      }

      user = await this.prisma.users.create({
        data: {
          role_id: userRole.id,
          name: payload.name || payload.email,
          email: payload.email,
          google_id: payload.sub,
          email_verified: true,
          last_login_at: new Date(),
          user_profiles: {
            create: {},
          },
        },
        include: {
          roles: true,
          user_profiles: true,
        },
      });
    } else {
      if (!user.is_active) {
        throw new UnauthorizedException(
          'Akun pengguna sedang dinonaktifkan.',
        );
      }

      user = await this.prisma.users.update({
        where: {
          id: user.id,
        },
        data: {
          last_login_at: new Date(),
          email_verified: true,
        },
        include: {
          roles: true,
          user_profiles: true,
        },
      });
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.roles.name,
    });

    return {
      message: 'Login Google berhasil.',
      access_token: accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.roles.name,
        onboarding_completed:
          user.user_profiles?.onboarding_completed ?? false,
      },
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.users.findUnique({
      where: {
        id: userId,
      },
      include: {
        roles: true,
        user_profiles: true,
      },
    });

    if (!user || !user.is_active) {
      throw new UnauthorizedException(
        'Pengguna tidak ditemukan atau akun dinonaktifkan.',
      );
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.roles.name,
      email_verified: user.email_verified,
      is_active: user.is_active,
      last_login_at: user.last_login_at,
      profile: {
        english_level: user.user_profiles?.english_level ?? null,
        avatar_url: user.user_profiles?.avatar_url ?? null,
        date_of_birth: user.user_profiles?.date_of_birth ?? null,
        bio: user.user_profiles?.bio ?? null,
        onboarding_completed:
          user.user_profiles?.onboarding_completed ?? false,
      },
    };
  }

  async completeOnboarding(
    userId: string,
    dto: CompleteOnboardingDto,
  ) {
    const level = dto.english_level.toUpperCase();

    const curriculumMapping = {
      BEGINNER: 0,
      INTERMEDIATE: 3,
      ADVANCED: 5,
    };

    const startingLevel =
      curriculumMapping[level as keyof typeof curriculumMapping];

    const profile = await this.prisma.user_profiles.upsert({
      where: {
        user_id: userId,
      },
      create: {
        user_id: userId,
        english_level: level,
        onboarding_completed: true,
      },
      update: {
        english_level: level,
        onboarding_completed: true,
      },
    });

    return {
      message: 'Onboarding berhasil diselesaikan.',
      profile: {
        english_level: profile.english_level,
        onboarding_completed: profile.onboarding_completed,
        starting_curriculum_level: startingLevel,
      },
    };
  }

}
