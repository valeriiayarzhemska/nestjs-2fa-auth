import { IsNotEmpty, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EnableTwoFactorDto {
  @ApiProperty({
    example: '123456',
    description: '6-digit code from authenticator app to verify setup',
  })
  @IsString()
  @IsNotEmpty()
  @Length(6, 6)
  token!: string;
}
