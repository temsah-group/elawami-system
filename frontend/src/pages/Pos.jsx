import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import { fmt } from '../config/shop.js';
import SaleDone from './SaleDone.jsx';

const num = (v) => Number(String(v).replace(/,/g, '')) || 0;

function Stock({ item }) {
  if (item.qty <= 0) return <span className="chip r">خلص</span>;
  if (item.qty < item.minQty) return <span className="chip a">{item.qty}</span>;
  return <span className="chip">{item.qty}</span>;
}

export default function Pos() {
  const { user, can } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [sel, setSel] = useState(0);
  const [cart, setCart] = useState([]); // [{item, qty}]
  const [priceType, setPriceType] = useState('retail');
  const [pay, setPay] = useState('cash');
  const [discount, setDiscount] = useState('');
  const [paid, setPaid] = useState('');
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const searchRef = useRef(null);
  const gridRef = useRef(null);

  const price = useCallback((it) => (priceType === 'wholesale' && it.wholesalePrice > 0 ? it.wholesalePrice : it.retailPrice), [priceType]);

  useEffect(() => { api('/items/summary').then((s) => setCategories(s.categories)).catch(() => {}); }, []);
  const loadProducts = useCallback(() => {
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (cat) p.set('category', cat);
    return api(`/items?${p}`).then((d) => { setProducts(d.items); setSel(0); }).catch((e) => setError(e.message));
  }, [q, cat]);
  useEffect(() => { const t = setTimeout(loadProducts, 200); return () => clearTimeout(t); }, [loadProducts]);
  useEffect(() => { searchRef.current?.focus(); }, []);

  const add = (it) => {
    setError('');
    setCart((c) => {
      const ex = c.find((l) => l.item.id === it.id);
      if (ex) return c.map((l) => (l.item.id === it.id ? { ...l, qty: l.qty + 1 } : l));
      return [...c, { item: it, qty: 1 }];
    });
    setQ('');
    searchRef.current?.focus();
  };
  const setQty = (id, qty) => setCart((c) => (qty <= 0 ? c.filter((l) => l.item.id !== id) : c.map((l) => (l.item.id === id ? { ...l, qty } : l))));

  const t = useMemo(() => {
    const subtotal = cart.reduce((s, l) => s + price(l.item) * l.qty, 0);
    const count = cart.reduce((s, l) => s + l.qty, 0);
    const disc = Math.min(num(discount), subtotal);
    const total = subtotal - disc;
    const cost = cart.reduce((s, l) => s + (l.item.cost || 0) * l.qty, 0);
    const paidNow = pay === 'credit' ? Math.min(num(paid), total) : total;
    return { subtotal, count, disc, total, profit: total - cost, paidNow, remaining: total - paidNow };
  }, [cart, price, discount, paid, pay]);

  const maxPct = user.role === 'owner' ? 100 : (can('sales.discount') ? user.maxDiscountPercent : 0);
  const discOver = t.subtotal > 0 && (t.disc / t.subtotal) * 100 > maxPct;

  const reset = () => {
    setCart([]); setDiscount(''); setPaid(''); setPay('cash'); setCustomer({ name: '', phone: '' }); setError(''); setDone(null);
    loadProducts(); searchRef.current?.focus();
  };

  const save = async (mode) => {
    if (!cart.length || busy) return;
    setBusy(true); setError('');
    try {
      const d = await api('/sales', {
        method: 'POST',
        body: {
          priceType, paymentMethod: pay, discount: t.disc, paid: t.paidNow, customer,
          lines: cart.map((l) => ({ itemId: l.item.id, qty: l.qty })),
        },
      });
      setDone({ sale: d.sale, mode });
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  // كيبورد: أسهم + Enter في البحث، F10 حفظ وطباعة
  const onSearchKey = (e) => {
    const cols = gridRef.current ? getComputedStyle(gridRef.current).gridTemplateColumns.split(' ').length : 1;
    const step = { ArrowLeft: 1, ArrowRight: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (step) { e.preventDefault(); setSel((s) => Math.max(0, Math.min(s + step, products.length - 1))); }
    if (e.key === 'Enter' && products[sel]) { e.preventDefault(); add(products[sel]); }
  };
  useEffect(() => {
    const k = (e) => { if (e.key === 'F10') { e.preventDefault(); save('print'); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  useEffect(() => { gridRef.current?.children[sel]?.scrollIntoView({ block: 'nearest' }); }, [sel]);

  const inCart = (id) => cart.find((l) => l.item.id === id)?.qty || 0;

  return (
    <div className="pos2">
      {/* ===== المنتجات (الشاشة كلها) ===== */}
      <div className="card prod-panel">
        <div className="row" style={{ marginBottom: 12 }}>
          <div className="seg">
            <button className={priceType === 'retail' ? 'on' : ''} onClick={() => setPriceType('retail')}>مستهلك</button>
            {can('sales.wholesale') && <button className={priceType === 'wholesale' ? 'on' : ''} onClick={() => setPriceType('wholesale')}>جملة</button>}
          </div>
          <div className="search-wrap" style={{ flex: 1 }}>
            <Icon name="search" />
            <input ref={searchRef} className="inp" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onSearchKey}
              placeholder="دوّر بالكود، الكود الدولي، الاسم أو الموديل — Enter يضيف" />
          </div>
        </div>
        <div className="cats">
          <button className={!cat ? 'on' : ''} onClick={() => setCat('')}>الكل</button>
          {categories.map((c) => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <div className="pgrid" ref={gridRef}>
          {products.map((p, i) => (
            <button key={p.id} className={`pcard${i === sel ? ' act' : ''}${p.qty <= 0 ? ' out' : ''}`} onClick={() => add(p)} onMouseEnter={() => setSel(i)}>
              <span className="pc-top"><span className="num">{p.code}</span><span className="num">رف {p.shelf}</span></span>
              <b className="pc-name">{p.name}</b>
              <small className="pc-fit">{p.fits.join(' • ')}</small>
              <span className="pc-bottom">
                <b className="num pc-price">{fmt(price(p))} <small>ج.م</small></b>
                <Stock item={p} />
              </span>
              {inCart(p.id) > 0 && <span className="incart">{inCart(p.id)}</span>}
            </button>
          ))}
          {!products.length && <div className="empty" style={{ gridColumn: '1/-1' }}><Icon name="box" />مفيش أصناف بالبحث ده</div>}
        </div>
      </div>

      {/* ===== الفاتورة على الجنب ===== */}
      <div className="card cart-panel">
        <div className="cp-head">
          <h3 style={{ margin: 0 }}><Icon name="receipt" /> الفاتورة</h3>
          <span className="chip">{t.count} قطعة</span>
          <span style={{ flex: 1 }} />
          {cart.length > 0 && <button className="btn sm danger" onClick={reset}>مسح</button>}
        </div>

        <div className="cp-lines">
          {cart.map((l) => (
            <div className="cline" key={l.item.id}>
              <div className="cl-name">
                <b>{l.item.name}</b>
                <small className="muted">{l.item.code} • رف {l.item.shelf} • {fmt(price(l.item))} للقطعة</small>
                {l.qty > l.item.qty && <small style={{ color: 'var(--red)' }}>الموجود {l.item.qty} بس</small>}
              </div>
              <span className="qty"><button onClick={() => setQty(l.item.id, l.qty + 1)}>+</button><span>{l.qty}</span><button onClick={() => setQty(l.item.id, l.qty - 1)}>−</button></span>
              <b className="num cl-total">{fmt(price(l.item) * l.qty)}</b>
              <button className="x" onClick={() => setQty(l.item.id, 0)} title="شيل"><Icon name="x" /></button>
            </div>
          ))}
          {!cart.length && <div className="empty" style={{ padding: '30px 10px' }}><Icon name="cart" />دوس على أي منتج عشان يتضاف هنا</div>}
        </div>

        <div className="cp-foot">
          <div className="sum-line"><span>الإجمالي</span><b className="num">{fmt(t.subtotal)}</b></div>
          <div className="sum-line"><span>خصم {maxPct < 100 && <small className="muted">(لحد {maxPct}%)</small>}</span>
            <input className="inp num" style={{ width: 110, padding: '5px 8px', borderColor: discOver ? 'var(--red)' : undefined }}
              value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="0" disabled={maxPct === 0} /></div>
          <div className="sum-line big"><span>المطلوب</span><span className="num">{fmt(t.total)} ج.م</span></div>

          <div className="seg w100" style={{ display: 'flex', marginBottom: 10 }}>
            <button style={{ flex: 1 }} className={pay === 'cash' ? 'on' : ''} onClick={() => setPay('cash')}>نقدي</button>
            <button style={{ flex: 1 }} className={pay === 'wallet' ? 'on' : ''} onClick={() => setPay('wallet')}>محفظة</button>
            {can('sales.credit') && <button style={{ flex: 1 }} className={pay === 'credit' ? 'on' : ''} onClick={() => setPay('credit')}>آجل</button>}
          </div>
          {pay === 'credit' && (
            <div className="grid g2" style={{ gap: 8 }}>
              <div className="field"><label>دفع</label><input className="inp num" value={paid} onChange={(e) => setPaid(e.target.value)} placeholder="0" /></div>
              <div className="field"><label>متبقي عليه</label><input className="inp num" readOnly value={fmt(t.remaining)} /></div>
            </div>
          )}
          <div className="grid g2" style={{ gap: 8 }}>
            <div className="field"><label>اسم العميل {pay === 'credit' ? '*' : ''}</label>
              <input className="inp" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder="عميل نقدي" /></div>
            <div className="field"><label>موبايل</label>
              <input className="inp num ltr" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} placeholder="01xxxxxxxxx" /></div>
          </div>
          {can('costs.view') && cart.length > 0 && (
            <div className="sum-line muted" style={{ fontSize: '.85rem', paddingTop: 0 }}><span>مكسب الفاتورة</span><b className="num" style={{ color: 'var(--ok)' }}>{fmt(t.profit)}</b></div>
          )}
          {error && <div className="err" style={{ marginTop: 8 }}>{error}</div>}
          <div className="grid g2" style={{ gap: 8, marginTop: 10 }}>
            <button className="btn pri lg" disabled={!cart.length || busy || discOver} onClick={() => save('print')}>
              <Icon name="print" /> {busy ? '…' : 'حفظ وطباعة'}</button>
            <button className="btn wa lg" disabled={!cart.length || busy || discOver} onClick={() => save('wa')}><Icon name="chat" /> واتساب</button>
          </div>
        </div>
      </div>

      {done && <SaleDone sale={done.sale} mode={done.mode} defaultPhone={customer.phone} onNew={reset} />}
    </div>
  );
}
