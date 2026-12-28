import { NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';
import { createApp } from '../src/main';

describe('Health (e2e)', () => {
  let app: NestFastifyApplication;

  beforeEach(async () => {
    app = await createApp();
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterEach(async () => {
    await app.close();
  });

  it.each(['/health/live', '/health', '/health/ready'])(
    'GET %s returns 200 when the process is healthy',
    async (path) => {
      const response = await request(app.getHttpServer()).get(path).expect(200);

      const body = response.body as { status: string };
      expect(body.status).toBe('ok');
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-request-id']).toEqual(expect.any(String));
    },
  );

  it('GET /health includes the heap readiness indicator', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .expect(200);

    const body = response.body as { details: Record<string, unknown> };
    expect(body.details).toHaveProperty('memory_heap');
  });
});
