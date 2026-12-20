import { Router } from 'express';
import { User } from '../models/User.js';
import { signToken, requireAuth } from '../middleware/auth.js';

// حماية بسيطة من تخمين كلمة السر: 5 محاولات غلط لكل اسم مستخدم في 10 دقايق
const failures = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILS = 5;

function isLocked(key) {
  const f = failures.get(key);
  if (!f) return false;
  if (Date.now() - f.first > WINDOW_MS) { failures.delete(key); return false; }
  return f.count >= MAX_FAILS;
}
function recordFail(key) {
  const f = failures.get(key);
  if (!f || Date.now() - f.first > WINDOW_MS) failures.set(key, { count: 1, first: Date.now() });
  else f.count += 1;
}

export function authRoutes(config) {
  const r = Router();

  r.post('/login', async (req, res) => {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!username || !password) return res.status(400).json({ message: 'اكتب اسم المستخدم وكلمة السر' });
    if (isLocked(username)) return res.status(429).json({ message: 'محاولات كتير غلط — استنى 10 دقايق' });

    const user = await User.findOne({ username }).select('+passwordHash');
    if (!user || !user.active || !(await user.checkPassword(password))) {
      recordFail(username);
      return res.status(401).json({ message: 'اسم المستخدم أو كلمة السر غلط' });
    }
    failures.delete(username);
    user.lastLoginAt = new Date();
    await user.save();
    res.json({ token: signToken(user, config), user: user.toPublic() });
  });

  r.get('/me', requireAuth(config), (req, res) => res.json({ user: req.user.toPublic() }));

  r.post('/change-password', requireAuth(config), async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!(await user.checkPassword(String(currentPassword || '')))) {
      return res.status(400).json({ message: 'كلمة السر الحالية غلط' });
    }
    try { await user.setPassword(String(newPassword || '')); } catch (e) { return res.status(400).json({ message: e.message }); }
    await user.save();
    res.json({ ok: true });
  });

  return r;
}
