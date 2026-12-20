// تشغيل تجريبي من غير Atlas: داتا بيز مؤقتة في الذاكرة بتتمسح لما تقفل.
// npm run dev:memory  ثم افتح http://localhost:5050
// مستخدمين التجربة: admin / admin123 (صاحب المحل) — ahmed / ahmed123 (بائع)
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDb } from '../config/db.js';
import { createApp } from '../app.js';
import { User } from '../models/User.js';

const mongo = await MongoMemoryServer.create();
await connectDb(mongo.getUri('alawami-system'));

for (const [username, name, role, password] of [
  ['admin', 'الحاج محمد', 'owner', 'admin123'],
  ['ahmed', 'أحمد', 'staff', 'ahmed123'],
]) {
  const u = new User({ username, name, role });
  await u.setPassword(password);
  await u.save();
}

const config = { jwtSecret: 'dev-only-secret', jwtExpiresIn: '12h' };
const port = Number(process.env.PORT) || 5050;
createApp(config).listen(port, '127.0.0.1', () => {
  console.log(`✔ تشغيل تجريبي (داتا مؤقتة): http://localhost:${port}`);
});
