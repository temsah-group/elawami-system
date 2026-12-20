import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { fmt } from '../config/shop.js';
import Receipt, { waNumber, whatsappText } from './Receipt.jsx';

export default function SaleDone({ sale, mode, defaultPhone, onNew }) {
  const [phone, setPhone] = useState(defaultPhone || '');
  const wa = waNumber(phone);

  const print = () => window.print();
  const send = () => window.open(`https://wa.me/${wa}?text=${encodeURIComponent(whatsappText(sale))}`, '_blank');

  useEffect(() => {
    if (mode === 'print') setTimeout(print, 150);
    const k = (e) => { if (e.key === 'Escape' || e.key === 'F1') { e.preventDefault(); onNew(); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="modal-bg">
      <div className="modal" style={{ width: 780 }}>
        <div className="mh"><h3><span style={{ color: 'var(--ok)' }}>✔</span> اتحفظت الفاتورة رقم {sale.number} — {fmt(sale.total)} ج.م</h3></div>
        <div className="mb grid g2" style={{ alignItems: 'start' }}>
          <div><div className="muted" style={{ fontSize: '.8rem', marginBottom: 6 }}>شكل الفاتورة المطبوعة (ورق كاشير 80مم)</div>
            <div className="print-area"><Receipt sale={sale} /></div></div>
          <div>
            <div className="field"><label>رقم واتساب العميل</label>
              <input className="inp num ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" autoFocus={mode === 'wa'} /></div>
            <div className="wa-prev"><div className="wa-msg">{whatsappText(sale)}</div></div>
            <p className="muted" style={{ fontSize: '.8rem' }}>بيفتح واتساب بالرسالة جاهزة — محتاج نت ساعتها.</p>
          </div>
        </div>
        <div className="mf">
          <button className="btn pri" onClick={print}><Icon name="print" /> طباعة</button>
          <button className="btn wa" disabled={!wa} onClick={send} title={wa ? '' : 'اكتب رقم موبايل صح'}><Icon name="chat" /> إرسال واتساب</button>
          <span style={{ flex: 1 }} />
          <button className="btn" onClick={onNew}>فاتورة جديدة <span className="muted" style={{ fontSize: '.8rem' }}>Esc</span></button>
        </div>
      </div>
    </div>
  );
}
