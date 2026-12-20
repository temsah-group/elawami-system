// MONGO_URI مقبول برضه كاسم بديل
if (!process.env.MONGODB_URI && process.env.MONGO_URI) process.env.MONGODB_URI = process.env.MONGO_URI;

const required = ['MONGODB_URI', 'JWT_SECRET'];

export function loadEnv() {
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error(`ناقص في ملف backend/.env: ${missing.join(', ')} — شوف backend/.env.example`);
    process.exit(1);
  }
  return {
    mongoUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
    port: Number(process.env.PORT) || 5050,
  };
}
