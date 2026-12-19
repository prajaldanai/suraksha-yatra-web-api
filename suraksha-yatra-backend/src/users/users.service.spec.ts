import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { AuthService } from '../auth/auth.service.js';
import { User } from './entities/user.entity.js';
import { UsersService } from './users.service.js';

// MOCKED TEST: the MongoDB model is a fake object, so nothing is saved to
// Atlas. This only checks the logic inside UsersService.
describe('UsersService.register (mocked database)', () => {
  let service: UsersService;
  const fakeModel = { exists: vi.fn(), create: vi.fn() };
  const fakeAuth = { hashPassword: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: fakeModel },
        { provide: AuthService, useValue: fakeAuth },
      ],
    }).compile();
    service = moduleRef.get(UsersService);
  });

  const input = { name: 'Sita Sharma', email: 'Sita@Example.com', password: 'secret123' };

  it('saves a new user with a hashed, lowercase-email record and hides the password', async () => {
    fakeModel.exists.mockResolvedValue(null);
    fakeAuth.hashPassword.mockResolvedValue('$2b$10$fakehash');
    fakeModel.create.mockResolvedValue({
      _id: { toString: () => 'abc123' },
      name: 'Sita Sharma',
      email: 'sita@example.com',
      password: '$2b$10$fakehash',
      createdAt: new Date('2026-01-01'),
    });

    const result = await service.register(input);

    expect(fakeModel.exists).toHaveBeenCalledWith({ email: 'sita@example.com' });
    expect(fakeModel.create).toHaveBeenCalledWith({
      name: 'Sita Sharma',
      email: 'sita@example.com',
      password: '$2b$10$fakehash', // the hash, never "secret123"
    });
    expect(result).toEqual({
      id: 'abc123',
      name: 'Sita Sharma',
      email: 'sita@example.com',
      createdAt: new Date('2026-01-01'),
    });
    expect(result).not.toHaveProperty('password');
  });

  it('throws 409 when the email already exists', async () => {
    fakeModel.exists.mockResolvedValue({ _id: 'x' });
    await expect(service.register(input)).rejects.toBeInstanceOf(ConflictException);
    expect(fakeModel.create).not.toHaveBeenCalled();
  });

  it('turns a MongoDB duplicate-key error (code 11000) into 409', async () => {
    fakeModel.exists.mockResolvedValue(null);
    fakeAuth.hashPassword.mockResolvedValue('hash');
    fakeModel.create.mockRejectedValue({ code: 11000 });
    await expect(service.register(input)).rejects.toBeInstanceOf(ConflictException);
  });

  it('passes other database errors through unchanged', async () => {
    fakeModel.exists.mockResolvedValue(null);
    fakeAuth.hashPassword.mockResolvedValue('hash');
    fakeModel.create.mockRejectedValue(new Error('connection lost'));
    await expect(service.register(input)).rejects.toThrow('connection lost');
  });
});
