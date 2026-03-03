import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...result } = user;
    return result;
  }

  async login(user: any) {
    // If 2FA is enabled, return a temporary token
    if (user.twoFactorEnabled) {
      const payload = {
        email: user.email,
        sub: user.id,
        isTwoFactorAuthenticated: false,
      };

      return {
        requiresTwoFactor: true,
        tempToken: this.jwtService.sign(payload, { expiresIn: '5m' }),
        message: 'Please provide two-factor authentication code',
      };
    }

    // If 2FA is not enabled, return full access token
    const payload = {
      email: user.email,
      sub: user.id,
      isTwoFactorAuthenticated: true,
    };

    return {
      requiresTwoFactor: false,
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        twoFactorEnabled: user.twoFactorEnabled,
      },
    };
  }

  async loginWithTwoFactor(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const payload = {
      email: user.email,
      sub: user.id,
      isTwoFactorAuthenticated: true,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        twoFactorEnabled: user.twoFactorEnabled,
      },
    };
  }
}
