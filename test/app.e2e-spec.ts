import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    vi.stubEnv('NODE_ENV', 'test');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PasswordHasher)
      .useValue(new PasswordHasher({ logN: 10 }))
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('POST /balance returns mock balance for a signed-in user', async () => {
    const registration = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Balance User',
        email: 'balance@example.com',
        password: 'secret123',
      })
      .expect(201);

    return request(app.getHttpServer())
      .post('/balance')
      .set('Authorization', `Bearer ${registration.body.accessToken}`)
      .expect(200)
      .expect({
        balance: 1_250_000,
        currency: 'UZS',
        source: 'mock',
      });
  });

  it('POST /balance rejects missing or invalid bearer tokens', async () => {
    await request(app.getHttpServer()).post('/balance').expect(401);

    await request(app.getHttpServer())
      .post('/balance')
      .set('Authorization', 'Bearer abc.def.ghi')
      .expect(401);
  });

  it('POST /balance is unavailable in production', async () => {
    const registration = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Balance User',
        email: 'production-balance@example.com',
        password: 'secret123',
      })
      .expect(201);
    vi.stubEnv('NODE_ENV', 'production');

    return request(app.getHttpServer())
      .post('/balance')
      .set('Authorization', `Bearer ${registration.body.accessToken}`)
      .expect(503);
  });

  afterEach(async () => {
    await app.close();
    vi.unstubAllEnvs();
  });
});
