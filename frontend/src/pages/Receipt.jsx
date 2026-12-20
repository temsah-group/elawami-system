import { SHOP, fmt } from '../config/shop.js';

const PAY = { cash: 'نقدي', wallet: 'محفظة / إنستاباي', credit: 'آجل' };

export function receiptDate(sale) {
  const d = new Date(sale.createdAt);
  return `${d.toLocaleDateString('en-GB')} ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
}

export default function Receipt({ sale }) {
  return (
    <div className="receipt">
      <h4>{SHOP.name}</h4>
      <div className="c">{SHOP.tagline}</div>
      <div className="c">{SHOP.branch}</div>
      <div className="c">ت: {SHOP.phone} (واتساب)</div>
      <hr />
      <div>فاتورة رقم: <b>{sale.number}</b> — {receiptDate(sale)}</div>
      <div>العميل: {sale.customer?.name || 'عميل نقدي'}{sale.customer?.phone ? ` — ${sale.customer.phone}` : ''}</div>
      <div>البائع: {sale.cashierName} • {sale.priceType === 'wholesale' ? 'جملة' : 'مستهلك'} • {PAY[sale.paymentMethod]}</div>
      <hr />
      <table>
        <thead><tr><th>الصنف</th><th>عدد</th><th>سعر</th><th>إجمالي</th></tr></thead>
        <tbody>
          {sale.lines.map((l) => (
            <tr key={l.code}><td>{l.name}</td><td>{l.qty}</td><td>{fmt(l.price)}</td><td>{fmt(l.price * l.qty)}</td></tr>
          ))}
        </tbody>
      </table>
      <hr />
      {sale.discount > 0 && <div className="rl"><span>الإجمالي</span><span>{fmt(sale.subtotal)}</span></div>}
      {sale.discount > 0 && <div className="rl"><span>خصم</span><span>{fmt(sale.discount)}</span></div>}
      <div className="rl"><b>المطلوب</b><b>{fmt(sale.total)} ج.م</b></div>
      <div className="rl"><span>المدفوع</span><span>{fmt(sale.paid)}</span></div>
      {sale.remaining > 0 && <div className="rl"><span>المتبقي</span><span>{fmt(sale.remaining)}</span></div>}
      <hr />
      <div className="c">{SHOP.footer}</div>
      <div className="c">شكراً لتعاملكم معنا</div>
    </div>
  );
}

export function whatsappText(sale) {
  const lines = sale.lines.map((l) => `• ${l.name} × ${l.qty} = ${fmt(l.price * l.qty)}`).join('\n');
  return [
    `أهلاً بحضرتك 👋`,
    `فاتورتك من ${SHOP.name}`,
    `رقم: ${sale.number} — ${receiptDate(sale)}`,
    '',
    lines,
    '',
    sale.discount > 0 ? `خصم: ${fmt(sale.discount)} ج.م` : null,
    `الإجمالي: ${fmt(sale.total)} ج.م`,
    `المدفوع: ${fmt(sale.paid)} ج.م`,
    sale.remaining > 0 ? `المتبقي: ${fmt(sale.remaining)} ج.م` : null,
    '',
    `📍 ${SHOP.branch}`,
    `📞 ${SHOP.phone}`,
  ].filter((x) => x !== null).join('\n');
}

// 01xxxxxxxxx → 201xxxxxxxxx
export function waNumber(phone) {
  const d = String(phone || '').replace(/\D/g, '');
  if (/^01\d{9}$/.test(d)) return `2${d}`;
  if (/^201\d{9}$/.test(d)) return d;
  return '';
}
