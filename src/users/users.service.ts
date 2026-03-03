import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { User } from './interfaces/user.interface';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  // In-memory storage for demo purposes
  private users: User[] = [];

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = this.users.find((u) => u.email === createUserDto.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const user: User = {
      id: Date.now().toString(),
      email: createUserDto.email,
      password: hashedPassword,
      twoFactorEnabled: false,
      createdAt: new Date(),
    };

    this.users.push(user);
    return user;
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find((u) => u.email === email);
  }

  async findById(id: string): Promise<User | undefined> {
    return this.users.find((u) => u.id === id);
  }

  async updateTwoFactorSecret(userId: string, secret: string): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.twoFactorSecret = secret;
    return user;
  }

  async enableTwoFactor(userId: string): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.twoFactorEnabled = true;
    return user;
  }

  async disableTwoFactor(userId: string): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    return user;
  }

  async getAllUsers(): Promise<Omit<User, 'password' | 'twoFactorSecret'>[]> {
    return this.users.map(
      ({ password: _password, twoFactorSecret: _twoFactorSecret, ...user }) => user,
    );
  }
}
