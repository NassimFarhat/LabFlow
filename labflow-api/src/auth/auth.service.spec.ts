import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserRole } from '../common/enums/user-role.enum';
describe('AuthService', () => {
  const usersService = { findByEmailWithPassword: jest.fn() };
  const jwtService = { signAsync: jest.fn().mockResolvedValue('token') };
  const config = { get: jest.fn().mockReturnValue('8h') };
  const service = new AuthService(
    usersService as never,
    jwtService as unknown as JwtService,
    config as unknown as ConfigService,
  );
  beforeEach(() => jest.clearAllMocks());
  it('returns a token for valid credentials', async () => {
    usersService.findByEmailWithPassword.mockResolvedValue({
      id: '1',
      email: 'admin@labflow.tn',
      passwordHash: await bcrypt.hash('Admin@123', 4),
      isActive: true,
      role: UserRole.ADMIN,
    });
    await expect(
      service.login({ email: 'admin@labflow.tn', password: 'Admin@123' }),
    ).resolves.toMatchObject({ accessToken: 'token' });
  });
  it('rejects invalid credentials', async () => {
    usersService.findByEmailWithPassword.mockResolvedValue(null);
    await expect(
      service.login({ email: 'x@x.tn', password: 'Password1' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
