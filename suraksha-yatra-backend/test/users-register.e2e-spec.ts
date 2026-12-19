import { INestApplication, ValidationPipe } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AuthModule } from '../src/auth/auth.module.js';
import { User } from '../src/users/entities/user.entity.js';
import { UsersController } from '../src/users/users.controller.js';
import { UsersService } from '../src/users/users.service.js';

// MOCKED HTTP TEST: real routes, real ValidationPipe and real bcrypt hashing,
// but a FAKE in-memory database. It is NOT an Atlas integration test.
describe('POST /api/v1/users/register (fake database)', () => {
  let app: INestApplication;
  const saved: any[] = [];

  const fakeModel = {
    exists: async ({ email }: { email: string }) =>
      saved.find((u) => u.email === email) ?? null,
    create: async (data: any) => {
      const doc = { ...data, _id: 'id-' + (saved.length + 1), createdAt: new Date() };
      saved.push(doc);
      return { ...doc, _id: { toString: () => doc._id } };
    },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AuthModule],
      controllers: [UsersController],
      providers: [UsersService, { provide: getModelToken(User.name), useValue: fakeModel }],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const url = '/api/v1/users/register';
  const body = { name: 'Sita Sharma', email: 'sita@example.com', password: 'secret123' };

  it('201: registers a user and never returns the password', async () => {
    const res = await request(app.getHttpServer()).post(url).send(body).expect(201);
    expect(res.body).toMatchObject({ name: 'Sita Sharma', email: 'sita@example.com' });
    expect(res.body.id).toBeDefined();
    expect(JSON.stringify(res.body)).not.toContain('password');
    expect(JSON.stringify(res.body)).not.toContain('$2');
    // the "database" holds a bcrypt hash, not the real password
    expect(saved[0].password).not.toBe('secret123');
    expect(saved[0].password.startsWith('$2')).toBe(true);
  });

  it('409: rejects a duplicate email, even with different letter case', async () => {
    await request(app.getHttpServer())
      .post(url)
      .send({ ...body, email: 'SITA@example.com' })
      .expect(409);
  });

  it('400: rejects an invalid email', async () => {
    await request(app.getHttpServer()).post(url).send({ ...body, email: 'bad' }).expect(400);
  });

  it('400: rejects a short password', async () => {
    await request(app.getHttpServer()).post(url).send({ ...body, password: '123' }).expect(400);
  });

  it('400: rejects a password that is a number', async () => {
    await request(app.getHttpServer())
      .post(url)
      .send({ ...body, email: 'new@example.com', password: 12345678 })
      .expect(400);
  });

  it('400: rejects an empty body', async () => {
    await request(app.getHttpServer()).post(url).send({}).expect(400);
  });
});
