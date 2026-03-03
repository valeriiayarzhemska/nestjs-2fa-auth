import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TwoFactorModule } from './two-factor/two-factor.module';

@Module({
  imports: [AuthModule, UsersModule, TwoFactorModule],
})
export class AppModule {}
