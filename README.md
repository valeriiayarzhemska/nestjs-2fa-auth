# NestJS 2FA Authentication System

A complete implementation of Two-Factor Authentication (2FA) using NestJS and authenticator apps (Google Authenticator, Authy, Microsoft Authenticator, etc.).

## Features

✅ User registration and authentication with JWT  
✅ Two-factor authentication with authenticator apps  
✅ QR code generation for easy authenticator setup  
✅ Enable/disable 2FA from user settings  
✅ Secure token verification  
✅ Comprehensive error handling  
✅ Swagger API documentation  
✅ Best practices and clean code architecture  

## Tech Stack

- **NestJS** - Progressive Node.js framework
- **JWT** - JSON Web Tokens for authentication
- **Passport** - Authentication middleware
- **Speakeasy** - 2FA token generation and verification
- **QRCode** - QR code generation
- **bcrypt** - Password hashing
- **Swagger** - API documentation

## Project Structure

```
src/
├── auth/                      # Authentication module
│   ├── dto/                   # Data transfer objects
│   │   ├── login.dto.ts
│   │   └── verify-two-factor.dto.ts
│   ├── guards/                # Authentication guards
│   │   ├── jwt-auth.guard.ts
│   │   ├── local-auth.guard.ts
│   │   └── two-factor.guard.ts
│   ├── strategies/            # Passport strategies
│   │   ├── jwt.strategy.ts
│   │   └── local.strategy.ts
│   ├── auth.controller.ts     # Auth endpoints
│   ├── auth.service.ts        # Auth business logic
│   └── auth.module.ts
├── users/                     # Users module
│   ├── dto/
│   │   └── create-user.dto.ts
│   ├── interfaces/
│   │   └── user.interface.ts
│   ├── users.service.ts
│   └── users.module.ts
├── two-factor/                # 2FA module
│   ├── dto/
│   │   ├── enable-two-factor.dto.ts
│   │   └── disable-two-factor.dto.ts
│   ├── two-factor.controller.ts
│   ├── two-factor.service.ts
│   └── two-factor.module.ts
├── app.module.ts
└── main.ts
```

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Create environment file:**
```bash
cp .env.example .env
```

3. **Update `.env` file with your configuration:**
```env
PORT=3000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRATION=1h

# 2FA Configuration
TWO_FA_APP_NAME=NestJS-2FA-App
```

4. **Run the application:**
```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000`  
Swagger documentation at `http://localhost:3000/api`

## API Endpoints

### Authentication

#### 1. Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123!"
}
```

#### 2. Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123!"
}
```

**Response (Without 2FA):**
```json
{
  "requiresTwoFactor": false,
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "123",
    "email": "user@example.com",
    "twoFactorEnabled": false
  }
}
```

**Response (With 2FA Enabled):**
```json
{
  "requiresTwoFactor": true,
  "tempToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Please provide two-factor authentication code"
}
```

#### 3. Verify 2FA Code (After Login)
```http
POST /auth/verify-2fa
Authorization: Bearer {tempToken}
Content-Type: application/json

{
  "token": "123456"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "123",
    "email": "user@example.com",
    "twoFactorEnabled": true
  }
}
```

#### 4. Get Profile
```http
POST /auth/profile
Authorization: Bearer {access_token}
```

### Two-Factor Authentication

#### 1. Setup 2FA (Generate QR Code)
```http
POST /2fa/setup
Authorization: Bearer {access_token}
```

**Response:**
```json
{
  "message": "Scan the QR code with your authenticator app",
  "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
  "secret": "JBSWY3DPEHPK3PXP",
  "instructions": [
    "1. Open your authenticator app (Google Authenticator, Authy, etc.)",
    "2. Scan the QR code or manually enter the secret",
    "3. Enter the 6-digit code from your app to confirm setup"
  ]
}
```

#### 2. Enable 2FA
```http
POST /2fa/enable
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "token": "123456"
}
```

**Response:**
```json
{
  "message": "Two-factor authentication enabled successfully",
  "twoFactorEnabled": true
}
```

#### 3. Disable 2FA
```http
POST /2fa/disable
Authorization: Bearer {access_token}
Content-Type: application/json

{
  "token": "123456"
}
```

**Response:**
```json
{
  "message": "Two-factor authentication disabled successfully",
  "twoFactorEnabled": false
}
```

#### 4. Check 2FA Status
```http
POST /2fa/status
Authorization: Bearer {access_token}
```

**Response:**
```json
{
  "twoFactorEnabled": true,
  "hasSecret": true
}
```

## Usage Flow

### Complete 2FA Setup Flow

1. **Register a new user:**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123!"}'
```

2. **Login to get access token:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123!"}'
```

3. **Setup 2FA (get QR code):**
```bash
curl -X POST http://localhost:3000/2fa/setup \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

4. **Scan QR code with authenticator app** (Google Authenticator, Authy, etc.)

5. **Enable 2FA with verification code:**
```bash
curl -X POST http://localhost:3000/2fa/enable \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"token":"123456"}'
```

6. **Login again (now with 2FA):**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Password123!"}'
```

7. **Verify 2FA code:**
```bash
curl -X POST http://localhost:3000/auth/verify-2fa \
  -H "Authorization: Bearer TEMP_TOKEN_FROM_LOGIN" \
  -H "Content-Type: application/json" \
  -d '{"token":"123456"}'
```

## Testing with Swagger

1. Start the application: `npm run start:dev`
2. Open browser: `http://localhost:3000/api`
3. Try the endpoints using the interactive Swagger UI

## Supported Authenticator Apps

- Google Authenticator (iOS, Android)
- Microsoft Authenticator (iOS, Android)
- Authy (iOS, Android, Desktop)
- 1Password
- LastPass Authenticator
- Any TOTP-compatible authenticator app

## Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure token-based authentication
- **2FA Protection**: TOTP-based two-factor authentication
- **Time-based Codes**: 30-second rotating codes
- **Validation**: Input validation with class-validator
- **Error Handling**: Comprehensive error messages
- **Guards**: Route protection with custom guards

## Best Practices Implemented

1. **Modular Architecture**: Separated concerns with modules
2. **DTOs**: Data validation with class-validator
3. **Guards**: Route protection and authorization
4. **Services**: Business logic separation
5. **Error Handling**: Proper HTTP exceptions
6. **Documentation**: Swagger/OpenAPI documentation
7. **Environment Variables**: Configuration management
8. **TypeScript**: Type safety throughout
9. **Code Formatting**: Prettier and ESLint configured

## Development

```bash
# Run in development mode
npm run start:dev

# Run tests
npm run test

# Lint code
npm run lint

# Format code
npm run format
```

## Production Deployment

1. **Update environment variables** with production values
2. **Build the application:**
```bash
npm run build
```

3. **Start production server:**
```bash
npm run start:prod
```

4. **Use a real database** instead of in-memory storage (PostgreSQL, MongoDB, etc.)
5. **Set up HTTPS** for secure communication
6. **Use environment-specific secrets** for JWT

## Notes

- **In-Memory Storage**: This implementation uses in-memory storage for demo purposes. For production, integrate a real database (PostgreSQL, MongoDB, MySQL, etc.)
- **Secret Key**: Change the JWT_SECRET in production to a strong, random secret
- **HTTPS**: Always use HTTPS in production for secure token transmission
- **Rate Limiting**: Consider adding rate limiting for authentication endpoints

## License

MIT

## Author

Created as part of Personal Development Plan for JavaScript Developer
