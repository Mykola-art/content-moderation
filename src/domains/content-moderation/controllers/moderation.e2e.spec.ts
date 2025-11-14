import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../../app.module';

describe('ModerationController', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });


  it('/moderation/results/:id (GET) - should return moderation result by id', async () => {

    const analyzeRes = await request(app.getHttpServer())
      .post('/moderation/analyze')
      .send({ content: 'Text', contentType: 'text' });
  
    const id = analyzeRes.body.id;
  
    const res = await request(app.getHttpServer())
      .get(`/moderation/results/${id}`)
      .expect(200);
  
    expect(res.body.id).toBe(id);
  });

  it('/moderation/stats (GET) - should return stats', async () => {
    const res = await request(app.getHttpServer())
      .get('/moderation/stats?days=7')
      .expect(200);
  
    expect(Array.isArray(res.body)).toBe(true);
  });


});