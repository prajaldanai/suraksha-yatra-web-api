import { compare } from 'bcryptjs';
import { AuthService } from './auth.service.js';

// Uses the REAL bcryptjs library. No database involved.
describe('AuthService', () => {
  const authService = new AuthService();

  it('returns a bcrypt hash, not the original password', async () => {
    const hash = await authService.hashPassword('secret123');
    expect(hash).not.toBe('secret123');
    expect(hash.startsWith('$2')).toBe(true);
  });

  it('creates a hash that matches the original password', async () => {
    const hash = await authService.hashPassword('secret123');
    expect(await compare('secret123', hash)).toBe(true);
    expect(await compare('wrong-password', hash)).toBe(false);
  });
});
