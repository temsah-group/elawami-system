import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { PERMISSIONS, ROLE_DEFAULTS } from '../config/permissions.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    username: {
      type: String, required: true, unique: true, trim: true, lowercase: true,
      match: [/^[a-z0-9._-]{3,30}$/, 'اسم المستخدم: حروف إنجليزي صغيرة وأرقام من 3 لـ 30'],
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['owner', 'staff'], default: 'staff' },
    // لو فاضية بنستخدم صلاحيات الدور الافتراضية
    permissions: { type: [{ type: String, enum: PERMISSIONS }], default: undefined },
    maxDiscountPercent: { type: Number, default: 5, min: 0, max: 100 },
    active: { type: Boolean, default: true },
    lastLoginAt: Date,
  },
  { timestamps: true },
);

userSchema.methods.setPassword = async function setPassword(plain) {
  if (!plain || plain.length < 6) throw new Error('كلمة السر لازم تكون 6 حروف على الأقل');
  this.passwordHash = await bcrypt.hash(plain, 12);
};

userSchema.methods.checkPassword = function checkPassword(plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.methods.effectivePermissions = function effectivePermissions() {
  if (this.role === 'owner') return PERMISSIONS;
  return this.permissions?.length ? this.permissions : ROLE_DEFAULTS[this.role];
};

userSchema.methods.toPublic = function toPublic() {
  return {
    id: this._id.toString(),
    name: this.name,
    username: this.username,
    role: this.role,
    permissions: this.effectivePermissions(),
    maxDiscountPercent: this.role === 'owner' ? 100 : this.maxDiscountPercent,
  };
};

export const User = mongoose.model('User', userSchema);
