import { Router } from 'express';
import { User } from '../models/User.js';
import { requireAuth, requirePermission } from '../middleware/auth.js';

export function userRoutes(config) {
  const r = Router();
  r.use(requireAuth(config), requirePermission('users.manage'));

  r.get('/', async (_req, res) => {
    const users = await User.find().sort({ createdAt: 1 });
    res.json({ users: users.map((u) => ({ ...u.toPublic(), active: u.active, lastLoginAt: u.lastLoginAt })) });
  });

  r.post('/', async (req, res) => {
    const { name, username, password, role = 'staff', permissions, maxDiscountPercent } = req.body || {};
    try {
      const user = new User({ name, username, role, permissions, maxDiscountPercent });
      await user.setPassword(String(password || ''));
      await user.save();
      res.status(201).json({ user: user.toPublic() });
    } catch (e) {
      const msg = e.code === 11000 ? 'اسم المستخدم ده موجود قبل كده' : e.message;
      res.status(400).json({ message: msg });
    }
  });

  r.patch('/:id', async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'المستخدم مش موجود' });
    const { name, role, permissions, maxDiscountPercent, active, password } = req.body || {};
    if (user._id.equals(req.user._id) && (active === false || role === 'staff')) {
      return res.status(400).json({ message: 'مينفعش توقف حسابك أو تشيل صلاحياتك بنفسك' });
    }
    if (name !== undefined) user.name = name;
    if (role !== undefined) user.role = role;
    if (permissions !== undefined) user.permissions = permissions;
    if (maxDiscountPercent !== undefined) user.maxDiscountPercent = maxDiscountPercent;
    if (active !== undefined) user.active = active;
    try {
      if (password) await user.setPassword(String(password));
      await user.save();
    } catch (e) { return res.status(400).json({ message: e.message }); }
    res.json({ user: user.toPublic() });
  });

  return r;
}
