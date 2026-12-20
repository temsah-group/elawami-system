import { loadEnv } from './config/env.js';
import { connectDb } from './config/db.js';
import { createApp } from './app.js';

const config = loadEnv();

try {
  await connectDb(config.mongoUri);
} catch (e) {
  console.error('✖ مقدرتش أتصل بـ Atlas — اتأكد من النت ومن MONGODB_URI ومن إن IP الجهاز مسموح في Atlas.');
  console.error(e.message);
  process.exit(1);
}

// على جهاز المحل بس (127.0.0.1)، محدش من برة يقدر يوصل
const host = process.env.HOST || '127.0.0.1';
createApp(config).listen(config.port, host, () => {
  console.log(`✔ السيستم شغال: http://localhost:${config.port}`);
});
