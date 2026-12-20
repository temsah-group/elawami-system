import { Router } from 'express';
import { Sale } from '../models/Sale.js';
import { Item } from '../models/Item.js';
import { nextSeq } from '../models/Counter.js';
import { requireAuth, requirePermission } from '../middleware/auth.js';

const round2 = (n) => Math.round(n * 100) / 100;

function shape(sale, canSeeCost) {
  const o = sale.toObject({ versionKey: false });
  o.id = o._id.toString();
  delete o._id;
  if (canSeeCost) o.profit = round2(sale.profit);
  else o.lines = o.lines.map(({ cost, ...l }) => l);
  return o;
}

class SaleError extends Error {}

export function saleRoutes(config) {
  const r = Router();
  r.use(requireAuth(config));

  // POST /api/sales  { priceType, lines:[{itemId, qty}], discount, paymentMethod, paid, customer:{name,phone} }
  r.post('/', requirePermission('sales.create'), async (req, res) => {
    const perms = req.user.effectivePermissions();
    const b = req.body || {};
    const priceType = b.priceType === 'wholesale' ? 'wholesale' : 'retail';
    const paymentMethod = ['cash', 'wallet', 'credit'].includes(b.paymentMethod) ? b.paymentMethod : 'cash';
    const customer = { name: String(b.customer?.name || '').trim(), phone: String(b.customer?.phone || '').trim() };

    try {
      if (priceType === 'wholesale' && !perms.includes('sales.wholesale')) throw new SaleError('معندكش صلاحية البيع بسعر الجملة');
      if (paymentMethod === 'credit' && !perms.includes('sales.credit')) throw new SaleError('معندكش صلاحية البيع آجل');
      if (paymentMethod === 'credit' && !customer.name) throw new SaleError('البيع الآجل لازم يكون باسم عميل');

      // نجمع نفس الصنف لو اتكرر
      const wanted = new Map();
      for (const l of b.lines || []) {
        const q = Math.floor(Number(l.qty));
        if (!l.itemId || !(q > 0)) throw new SaleError('فيه سطر في الفاتورة ناقص أو العدد غلط');
        wanted.set(l.itemId, (wanted.get(l.itemId) || 0) + q);
      }
      if (!wanted.size) throw new SaleError('الفاتورة فاضية');

      const items = await Item.find({ _id: { $in: [...wanted.keys()] }, active: true });
      if (items.length !== wanted.size) throw new SaleError('فيه صنف مش موجود أو اتوقف');

      const lines = items.map((it) => ({
        item: it._id, code: it.code, name: it.name, shelf: it.shelf, qty: wanted.get(it._id.toString()),
        price: priceType === 'wholesale' && it.wholesalePrice > 0 ? it.wholesalePrice : it.retailPrice, cost: it.cost,
      }));
      const short = lines.filter((l) => items.find((i) => i._id.equals(l.item)).qty < l.qty);
      if (short.length) throw new SaleError(`الرصيد مش مكفي: ${short.map((l) => l.name).join('، ')}`);

      const subtotal = round2(lines.reduce((s, l) => s + l.price * l.qty, 0));
      const discount = round2(Math.max(0, Number(b.discount) || 0));
      const maxPct = req.user.role === 'owner' ? 100 : (perms.includes('sales.discount') ? req.user.maxDiscountPercent : 0);
      if (discount > subtotal) throw new SaleError('الخصم أكبر من الإجمالي');
      if (subtotal > 0 && (discount / subtotal) * 100 > maxPct + 1e-9) throw new SaleError(`أقصى خصم مسموحلك ${maxPct}%`);
      const total = round2(subtotal - discount);
      let paid = paymentMethod === 'credit' ? round2(Math.max(0, Number(b.paid) || 0)) : total;
      if (paid > total) paid = total;
      const remaining = round2(total - paid);
      if (remaining > 0 && !perms.includes('sales.credit')) throw new SaleError('معندكش صلاحية تسيب باقي على العميل');

      // نخصم من المخزن صنف صنف — ولو صنف فشل نرجّع اللي اتخصم
      const done = [];
      for (const l of lines) {
        const u = await Item.updateOne({ _id: l.item, qty: { $gte: l.qty } }, { $inc: { qty: -l.qty } });
        if (!u.modifiedCount) {
          await Promise.all(done.map((d) => Item.updateOne({ _id: d.item }, { $inc: { qty: d.qty } })));
          throw new SaleError(`الرصيد اتغير — ${l.name} مش مكفي دلوقتي`);
        }
        done.push(l);
      }

      try {
        const sale = await Sale.create({
          number: await nextSeq('saleNumber', 10000), priceType, customer, lines, subtotal, discount, total,
          paymentMethod, paid, remaining, cashier: req.user._id, cashierName: req.user.name,
        });
        res.status(201).json({ sale: shape(sale, perms.includes('costs.view')) });
      } catch (e) {
        await Promise.all(done.map((d) => Item.updateOne({ _id: d.item }, { $inc: { qty: d.qty } })));
        throw e;
      }
    } catch (e) {
      if (e instanceof SaleError) return res.status(400).json({ message: e.message });
      throw e;
    }
  });

  // آخر الفواتير (لسجل الفواتير والرئيسية)
  r.get('/', requirePermission('sales.create'), async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const sales = await Sale.find().sort({ number: -1 }).limit(limit);
    const canSeeCost = req.user.effectivePermissions().includes('costs.view');
    res.json({ sales: sales.map((s) => shape(s, canSeeCost)) });
  });

  r.get('/:number', requirePermission('sales.create'), async (req, res) => {
    const sale = await Sale.findOne({ number: Number(req.params.number) });
    if (!sale) return res.status(404).json({ message: 'الفاتورة مش موجودة' });
    res.json({ sale: shape(sale, req.user.effectivePermissions().includes('costs.view')) });
  });

  return r;
}
