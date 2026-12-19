import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { CreateUserDto } from './create-user.dto.js';

// Uses the same ValidationPipe settings as main.ts. No database involved.
const pipe = new ValidationPipe({
  whitelist: true,
  transform: true,
  transformOptions: { enableImplicitConversion: true },
});
const check = (body: unknown) =>
  pipe.transform(body, { type: 'body', metatype: CreateUserDto });

describe('CreateUserDto validation', () => {
  const good = { name: 'Sita Sharma', email: 'sita@example.com', password: 'secret123' };

  it('accepts valid input', async () => {
    await expect(check(good)).resolves.toMatchObject(good);
  });

  it('trims spaces around name and email', async () => {
    const result = await check({ ...good, name: '  Sita  ', email: ' sita@example.com ' });
    expect(result).toMatchObject({ name: 'Sita', email: 'sita@example.com' });
  });

  it('removes unknown fields such as role', async () => {
    const result = await check({ ...good, role: 'admin' });
    expect(result).not.toHaveProperty('role');
  });

  it.each([
    ['missing name', { ...good, name: undefined }],
    ['empty name', { ...good, name: '' }],
    ['one-letter name', { ...good, name: 'S' }],
    ['invalid email', { ...good, email: 'not-an-email' }],
    ['missing email', { ...good, email: undefined }],
    ['short password', { ...good, password: '123' }],
    ['missing password', { ...good, password: undefined }],
    ['number password', { ...good, password: 12345678 }],
    ['array password', { ...good, password: ['secret123'] }],
    ['number name', { ...good, name: 12345 }],
    ['empty body', {}],
  ])('rejects %s', async (_label, body) => {
    await expect(check(body)).rejects.toBeInstanceOf(BadRequestException);
  });
});
