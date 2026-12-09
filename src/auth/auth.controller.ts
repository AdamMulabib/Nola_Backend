import { CompleteOnboardingDto } from './dto/complete-onboarding.dto.js';
import {
  Body,
  Controller,
  Post,
  Get,
  Req,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('google')
  async googleLogin(@Body('idToken') idToken: string) {
    if (!idToken || typeof idToken !== 'string') {
      throw new BadRequestException(
        'Google ID Token wajib dikirim.',
      );
    }

    return this.authService.googleLogin(idToken);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Req() req: any) {
    return this.authService.getProfile(req.user.id);
  }
  
  @UseGuards(JwtAuthGuard)
  @Post('onboarding')
  async completeOnboarding(
    @Req() req: any,
    @Body() dto: CompleteOnboardingDto,
  ) {
    return this.authService.completeOnboarding(
      req.user.id,
      dto,
    );
  }
}
