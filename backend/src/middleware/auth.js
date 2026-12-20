import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export function signToken(user, { jwtSecret, jwtExpiresIn }) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, jwtSecret, { expiresIn: jwtExpiresIn });
}

// بيتأكد إن فيه جلسة صالحة ويحط المستخدم في req.user
export function requireAuth(config) {
  return async (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'لازم تسجل دخول الأول' });
    try {
      const payload = jwt.verify(token, config.jwtSecret);
      const user = await User.findById(payload.sub);
      if (!user || !user.active) return res.status(401).json({ message: 'الحساب ده موقوف أو مش موجود' });
      req.user = user;
      next();
    } catch {
      return res.status(401).json({ message: 'الجلسة خلصت، سجل دخول تاني' });
    }
  };
}

export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user?.effectivePermissions().includes(permission)) {
      return res.status(403).json({ message: 'معندكش صلاحية للعملية دي' });
    }
    next();
  };
}
