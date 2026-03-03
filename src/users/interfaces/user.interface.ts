export interface User {
  id: string;
  email: string;
  password: string;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  createdAt: Date;
}
