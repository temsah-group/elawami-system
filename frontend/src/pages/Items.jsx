import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import ItemForm from './ItemForm.jsx';

const fmt = (n) => Number(n || 0).toLocaleString('en-US');

function StockBadge({ item }) {
  if (item.qty <= 0) return <span className="chip r">خلص</span>;
  if (item.qty < item.minQty) return <span className="chip a">{item.qty} — قرب يخلص</span>;
  return <b className="num">{item.qty}</b>;
}

export default function Items() {
  const { can } = useAuth();
  const seeCost = can('costs.view');
  const canEdit = can('items.manage');
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [model, setModel] = useState('');
  const [low, setLow] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | {} (جديد) | item
  const searchRef = useRef(null);

  const loadSummary = useCallback(() => api('/items/summary').then(setSummary).catch(() => {}), []);
  const load = useCallback(() => {
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (category) p.set('category', category);
    if (model) p.set('model', model);
    if (low) p.set('low', '1');
    setLoading(true);
    return api(`/items?${p}`)
      .then((d) => { setItems(d.items); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [q, category, model, low]);

  useEffect(() => { loadSummary(); searchRef.current?.focus(); }, [loadSummary]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const saved = () => { setEditing(null); load(); loadSummary(); };

  return (
    <section>
      {summary && (
        <div className="grid g4" style={{ marginBottom: 16 }}>
          <div className="card kpi"><div className="lbl">عدد الأصناف</div><div className="val">{fmt(summary.count)}</div></div>
          <div className="card kpi red" role="button" style={{ cursor: 'pointer' }} onClick={() => setLow(true)}>
            <div className="lbl">قربت تخلص</div><div className="val">{fmt(summary.low)}</div><div className="sub">دوس عشان تشوفها مع اللي خلصت</div></div>
          <div className="card kpi red"><div className="lbl">خلصت</div><div className="val">{fmt(summary.out)}</div></div>
          {seeCost
            ? <div className="card kpi"><div className="lbl">قيمة المخزن (بسعر الشراء)</div><div className="val">{fmt(summary.stockValue)} ج.م</div></div>
            : <div className="card kpi"><div className="lbl">التصنيفات</div><div className="val">{summary.categories.length}</div></div>}
        </div>
      )}
      <div className="card">
        <div className="row" style={{ marginBottom: 14 }}>
          <div className="search-wrap" style={{ flex: '1 1 280px' }}>
            <Icon name="search" />
            <input ref={searchRef} className="inp" style={{ fontSize: '1rem', padding: '11px 46px 11px 12px', borderWidth: 1 }}
              placeholder="كود، كود دولي (OEM)، اسم، أو موديل عربية" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="inp" style={{ width: 170 }} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">كل التصنيفات</option>
            {summary?.categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="inp" style={{ width: 170 }} value={model} onChange={(e) => setModel(e.target.value)}>
            <option value="">كل الموديلات</option>
            {summary?.models.map((m) => <option key={m}>{m}</option>)}
          </select>
          <label className="row" style={{ gap: 6, cursor: 'pointer' }}>
            <input type="checkbox" checked={low} onChange={(e) => setLow(e.target.checked)} /> اللي قربت تخلص أو خلصت
          </label>
          <span style={{ flex: 1 }} />
          {canEdit && <button className="btn pri" onClick={() => setEditing({})}><Icon name="plus" /> صنف جديد</button>}
        </div>

        {error && <div className="err">{error}</div>}
        <table>
          <thead><tr>
            <th>كود</th><th>كود دولي (OEM)</th><th>اسم الصنف — ويركب على</th><th>التصنيف</th><th>الرف</th><th>الرصيد</th>
            {seeCost && <th>سعر الشراء</th>}<th>جملة</th><th>مستهلك</th>{canEdit && <th />}
          </tr></thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td className="num">{i.code}</td>
                <td className="mono" style={{ fontSize: '.78rem', whiteSpace: 'nowrap' }}>{i.oemCodes.join('، ')}</td>
                <td><b>{i.name}</b>{i.brand && <span className="muted" style={{ fontSize: '.8rem' }}> • {i.brand}</span>}
                  <div className="muted" style={{ fontSize: '.8rem' }}>{i.fits.join(' • ')}</div></td>
                <td style={{ whiteSpace: 'nowrap' }}>{i.category}</td>
                <td className="num">{i.shelf}</td>
                <td><StockBadge item={i} /></td>
                {seeCost && <td className="num">{fmt(i.cost)}</td>}
                <td className="num">{fmt(i.wholesalePrice)}</td>
                <td className="num"><b>{fmt(i.retailPrice)}</b></td>
                {canEdit && <td><button className="btn sm" onClick={() => setEditing(i)}>تعديل</button></td>}
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !items.length && !error && (
          <div className="empty"><Icon name="box" />مفيش أصناف بالبحث ده</div>
        )}
        {!loading && items.length > 0 && <p className="muted" style={{ fontSize: '.85rem', margin: '12px 0 0' }}>{items.length} صنف</p>}
      </div>
      {editing && <ItemForm item={editing} onClose={() => setEditing(null)} onSaved={saved} categories={summary?.categories || []} />}
    </section>
  );
}
