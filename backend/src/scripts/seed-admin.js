// بيعمل أول حساب لصاحب المحل. شغّله مرة واحدة: npm run seed:admin
import mongoose from 'mongoose';
import { loadEnv } from '../config/env.js';
import { connectDb } from '../config/db.js';
import { User } from '../models/User.js';

const config = loadEnv();
const username = (process.env.ADMIN_USERNAME || 'admin').toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME || 'صاحب المحل';

if (!password) {
  console.error('حط ADMIN_PASSWORD في backend/.env الأول (6 حروف على الأقل).');
  process.exit(1);
}

await connectDb(config.mongoUri);
const exists = await User.findOne({ username });
if (exists) {
  console.log(`الحساب "${username}" موجود قبل كده — مفيش حاجة اتغيرت.`);
} else {
  const user = new User({ name, username, role: 'owner' });
  await user.setPassword(password);
  await user.save();
  console.log(`✔ اتعمل حساب صاحب المحل: ${username}`);
  console.log('امسح ADMIN_PASSWORD من ملف .env دلوقتي.');
}
await mongoose.disconnect();
