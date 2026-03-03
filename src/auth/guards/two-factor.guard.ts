import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class TwoFactorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('User not authenticated');
    }

    // If user has 2FA enabled, they must be fully authenticated (2FA verified)
    if (user.isTwoFactorAuthenticated === false) {
      throw new UnauthorizedException('Two-factor authentication required');
    }

    return true;
  }
}
