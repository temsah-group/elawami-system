import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { authRoutes } from './routes/auth.js';
import { userRoutes } from './routes/users.js';
import { itemRoutes } from './routes/items.js';
import { saleRoutes } from './routes/sales.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.resolve(here, '../../frontend/dist');

export function createApp(config) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRoutes(config));
  app.use('/api/users', userRoutes(config));
  app.use('/api/items', itemRoutes(config));
  app.use('/api/sales', saleRoutes(config));
  app.use('/api', (_req, res) => res.status(404).json({ message: 'مش موجود' }));

  // في التشغيل الفعلي: الباك بيعرض واجهة React المبنية على نفس البورت
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(frontendDist, 'index.html')));
  }

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: 'حصل خطأ في السيستم' });
  });
  return app;
}
