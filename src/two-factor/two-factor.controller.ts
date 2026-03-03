import {
  Controller,
  Post,
  UseGuards,
  Request,
  Body,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TwoFactorGuard } from '../auth/guards/two-factor.guard';
import { TwoFactorService } from './two-factor.service';
import { UsersService } from '../users/users.service';
import { EnableTwoFactorDto } from './dto/enable-two-factor.dto';
import { DisableTwoFactorDto } from './dto/disable-two-factor.dto';

@ApiTags('Two-Factor Authentication')
@Controller('2fa')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TwoFactorController {
  constructor(
    private twoFactorService: TwoFactorService,
    private usersService: UsersService,
  ) {}

  @Post('setup')
  @UseGuards(TwoFactorGuard)
  @ApiOperation({ summary: 'Generate 2FA setup (QR code and secret)' })
  @ApiResponse({ status: 200, description: 'QR code and secret generated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async setupTwoFactor(@Request() req: any) {
    const user = await this.usersService.findById(req.user.userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (user.twoFactorEnabled) {
      throw new BadRequestException('Two-factor authentication is already enabled');
    }

    const { secret, otpauthUrl } = this.twoFactorService.generateSecret(user.email);

    if (!otpauthUrl) {
      throw new BadRequestException('Failed to generate authentication URL');
    }

    const qrCode = await this.twoFactorService.generateQRCode(otpauthUrl);

    // Store the secret temporarily (not enabled yet)
    await this.usersService.updateTwoFactorSecret(user.id, secret);

    return {
      message: 'Scan the QR code with your authenticator app',
      qrCode,
      secret,
      instructions: [
        '1. Open your authenticator app (Google Authenticator, Authy, etc.)',
        '2. Scan the QR code or manually enter the secret',
        '3. Enter the 6-digit code from your app to confirm setup',
      ],
    };
  }

  @Post('enable')
  @UseGuards(TwoFactorGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Enable 2FA after verifying the setup code' })
  @ApiResponse({ status: 200, description: '2FA enabled successfully' })
  @ApiResponse({ status: 400, description: 'Invalid verification code or setup not initiated' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async enableTwoFactor(@Request() req: any, @Body() enableDto: EnableTwoFactorDto) {
    const user = await this.usersService.findById(req.user.userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (user.twoFactorEnabled) {
      throw new BadRequestException('Two-factor authentication is already enabled');
    }

    if (!user.twoFactorSecret) {
      throw new BadRequestException('Please setup 2FA first using /2fa/setup endpoint');
    }

    const isValid = this.twoFactorService.verifyToken(user.twoFactorSecret, enableDto.token);

    if (!isValid) {
      throw new BadRequestException('Invalid verification code. Please try again.');
    }

    await this.usersService.enableTwoFactor(user.id);

    return {
      message: 'Two-factor authentication enabled successfully',
      twoFactorEnabled: true,
    };
  }

  @Post('disable')
  @UseGuards(TwoFactorGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Disable 2FA with verification code' })
  @ApiResponse({ status: 200, description: '2FA disabled successfully' })
  @ApiResponse({ status: 400, description: 'Invalid verification code' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async disableTwoFactor(@Request() req: any, @Body() disableDto: DisableTwoFactorDto) {
    const user = await this.usersService.findById(req.user.userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!user.twoFactorEnabled) {
      throw new BadRequestException('Two-factor authentication is not enabled');
    }

    if (!user.twoFactorSecret) {
      throw new BadRequestException('No 2FA secret found');
    }

    const isValid = this.twoFactorService.verifyToken(user.twoFactorSecret, disableDto.token);

    if (!isValid) {
      throw new BadRequestException('Invalid verification code. Please try again.');
    }

    await this.usersService.disableTwoFactor(user.id);

    return {
      message: 'Two-factor authentication disabled successfully',
      twoFactorEnabled: false,
    };
  }

  @Post('status')
  @UseGuards(TwoFactorGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check 2FA status for current user' })
  @ApiResponse({ status: 200, description: '2FA status retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getTwoFactorStatus(@Request() req: any) {
    const user = await this.usersService.findById(req.user.userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      twoFactorEnabled: user.twoFactorEnabled,
      hasSecret: !!user.twoFactorSecret,
    };
  }
}
