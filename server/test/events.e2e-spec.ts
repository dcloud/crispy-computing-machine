import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Events (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /events', () => {
    it('should return 200 with data and meta', () => {
      return request(app.getHttpServer())
        .get('/events')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('meta');
          expect(res.body.meta).toHaveProperty('sports');
          expect(Array.isArray(res.body.data)).toBe(true);
          expect(Array.isArray(res.body.meta.sports)).toBe(true);
        });
    });

    it('should filter by status=live', () => {
      return request(app.getHttpServer())
        .get('/events?status=live')
        .expect(200)
        .expect((res) => {
          expect(
            res.body.data.every((e: any) => e.status === 'live'),
          ).toBe(true);
        });
    });

    it('should reject invalid status values', () => {
      return request(app.getHttpServer())
        .get('/events?status=invalid')
        .expect(400);
    });
  });

  describe('GET /events/:id', () => {
    it('should return a single event for a valid ID', () => {
      return request(app.getHttpServer())
        .get('/events/evt-0001')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('id', 'evt-0001');
          expect(res.body).toHaveProperty('title');
          expect(res.body).toHaveProperty('sport');
        });
    });

    it('should return 404 for an unknown ID', () => {
      return request(app.getHttpServer())
        .get('/events/evt-9999')
        .expect(404)
        .expect((res) => {
          expect(res.body.message).toBe('Event not found');
        });
    });
  });
});
