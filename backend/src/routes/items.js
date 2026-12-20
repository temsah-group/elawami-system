import { Router } from 'express';
import { Item, flatCodes } from '../models/Item.js';
import { nextSeq } from '../models/Counter.js';
import { requireAuth, requirePermission } from '../middleware/auth.js';

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const list = (v) => (Array.isArray(v) ? v : String(v || '').split(/[,،\n]/)).map((s) => s.trim()).filter(Boolean);

// اللي البائع ميشوفوش
function shape(item, canSeeCost) {
  const o = item.toObject({ versionKey: false });
  o.id = o._id.toString();
  delete o._id;
  if (!canSeeCost) delete o.cost;
  return o;
}

function pick(body) {
  const out = {};
  for (const k of ['name', 'category', 'brand', 'shelf', 'barcode']) if (body[k] !== undefined) out[k] = String(body[k]).trim();
  for (const k of ['qty', 'minQty', 'cost', 'wholesalePrice', 'retailPrice']) if (body[k] !== undefined && body[k] !== '') out[k] = Number(body[k]);
  if (body.oemCodes !== undefined) { out.oemCodes = list(body.oemCodes); out.oemSearch = flatCodes(out.oemCodes); }
  if (body.fits !== undefined) out.fits = list(body.fits);
  if (body.active !== undefined) out.active = !!body.active;
  return out;
}

export function itemRoutes(config) {
  const r = Router();
  r.use(requireAuth(config));

  // GET /api/items?q=&category=&model=&low=1
  r.get('/', async (req, res) => {
    const { q = '', category, model, low } = req.query;
    const filter = { active: true };
    if (category) filter.category = category;
    if (model) filter.fits = { $regex: escape(model), $options: 'i' };
    if (low === '1') filter.$expr = { $lt: ['$qty', '$minQty'] };
    const words = String(q).trim().split(/\s+/).filter(Boolean);
    if (words.length) {
      // كل كلمة لازم تلاقي نفسها في أي خانة (كود، OEM، اسم، يركب على، تصنيف، ماركة)
      filter.$and = words.map((w) => {
        const rx = { $regex: escape(w), $options: 'i' };
        const flat = { $regex: escape(w.replace(/[\s.-]/g, '')), $options: 'i' };
        return { $or: [{ code: rx }, { oemCodes: rx }, { oemSearch: flat }, { barcode: rx }, { name: rx }, { fits: rx }, { category: rx }, { brand: rx }] };
      });
    }
    const canSeeCost = req.user.effectivePermissions().includes('costs.view');
    const items = await Item.find(filter).sort({ category: 1, code: 1 }).limit(500);
    res.json({ items: items.map((i) => shape(i, canSeeCost)) });
  });

  // أرقام سريعة + قوايم التصنيفات والموديلات للفلاتر
  r.get('/summary', async (req, res) => {
    const canSeeCost = req.user.effectivePermissions().includes('costs.view');
    const [agg] = await Item.aggregate([
      { $match: { active: true } },
      { $group: {
        _id: null,
        count: { $sum: 1 },
        low: { $sum: { $cond: [{ $and: [{ $gt: ['$qty', 0] }, { $lt: ['$qty', '$minQty'] }] }, 1, 0] } },
        out: { $sum: { $cond: [{ $lte: ['$qty', 0] }, 1, 0] } },
        stockValue: { $sum: { $multiply: [{ $max: ['$qty', 0] }, '$cost'] } },
      } },
    ]);
    const categories = (await Item.distinct('category', { active: true })).sort();
    const fits = await Item.distinct('fits', { active: true });
    // "جولف 7 (2013–2020)" → "جولف 7"
    const models = [...new Set(fits.map((f) => f.replace(/\s*\(.*\)\s*/, '').trim()))].sort();
    const s = agg || { count: 0, low: 0, out: 0, stockValue: 0 };
    res.json({ count: s.count, low: s.low, out: s.out, stockValue: canSeeCost ? s.stockValue : undefined, categories, models });
  });

  r.post('/', requirePermission('items.manage'), async (req, res) => {
    try {
      const data = pick(req.body || {});
      data.code = String(req.body?.code || '').trim() || String(await nextSeq('itemCode', 1300));
      const item = await Item.create(data);
      res.status(201).json({ item: shape(item, true) });
    } catch (e) {
      res.status(400).json({ message: e.code === 11000 ? 'الكود ده متسجل لصنف تاني' : e.message });
    }
  });

  r.patch('/:id', requirePermission('items.manage'), async (req, res) => {
    try {
      const data = pick(req.body || {});
      if (req.body?.code) data.code = String(req.body.code).trim();
      const item = await Item.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ message: 'الصنف مش موجود' });
      res.json({ item: shape(item, true) });
    } catch (e) {
      res.status(400).json({ message: e.code === 11000 ? 'الكود ده متسجل لصنف تاني' : e.message });
    }
  });

  return r;
}
