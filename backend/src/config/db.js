import dns from 'node:dns';
import mongoose from 'mongoose';

// على بعض أجهزة ويندوز Node بياخد DNS محلي (127.0.0.1) بيرفض استعلام SRV بتاع Atlas.
// لو ده حصل بنرجع لـ DNS عام. ممكن تحدد سيرفرات بنفسك في .env: DNS_SERVERS=1.1.1.1,8.8.8.8
const FALLBACK_DNS = ['1.1.1.1', '8.8.8.8'];

async function ensureSrvResolvable(uri) {
  if (process.env.DNS_SERVERS) {
    dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()).filter(Boolean));
    return;
  }
  if (!uri.startsWith('mongodb+srv://')) return;
  const host = uri.replace('mongodb+srv://', '').split('@').pop().split(/[/?]/)[0];
  try {
    await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
  } catch (e) {
    if (['ECONNREFUSED', 'ETIMEOUT', 'ESERVFAIL'].includes(e.code)) {
      console.warn(`DNS الجهاز رفض استعلام Atlas (${e.code}) — هستخدم ${FALLBACK_DNS.join(' و ')}`);
      dns.setServers(FALLBACK_DNS);
    }
  }
}

export async function connectDb(uri) {
  mongoose.set('strictQuery', true);
  await ensureSrvResolvable(uri);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  console.log(`✔ متصل بالداتا بيز: ${mongoose.connection.name}`);
}
