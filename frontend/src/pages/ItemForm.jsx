import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import Icon from '../components/Icon.jsx';

const FIELDS = ['code', 'name', 'category', 'brand', 'shelf', 'barcode', 'qty', 'minQty', 'cost', 'wholesalePrice', 'retailPrice'];

export default function ItemForm({ item, onClose, onSaved, categories }) {
  const isNew = !item.id;
  const [f, setF] = useState(() => {
    const o = {};
    for (const k of FIELDS) o[k] = item[k] ?? '';
    o.oemCodes = (item.oemCodes || []).join('، ');
    o.fits = (item.fits || []).join('\n');
    if (isNew) { o.qty = 0; o.minQty = 2; }
    return o;
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const margin = Number(f.cost) > 0 && Number(f.retailPrice) > 0
    ? Math.round(((f.retailPrice - f.cost) / f.retailPrice) * 100) : null;

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const body = { ...f };
      if (isNew) await api('/items', { method: 'POST', body });
      else await api(`/items/${item.id}`, { method: 'PATCH', body });
      onSaved();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const F = ({ k, label, full, ...p }) => (
    <div className={`field${full ? ' full' : ''}`}><label>{label}</label><input className="inp" value={f[k]} onChange={set(k)} {...p} /></div>
  );

  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={save}>
        <div className="mh"><h3>{isNew ? 'صنف جديد' : `تعديل: ${item.name}`}</h3><button type="button" className="x" onClick={onClose}><Icon name="x" /></button></div>
        <div className="mb">
          <div className="fgrid">
            {F({ k: 'code', label: 'كود الصنف', placeholder: isNew ? 'تلقائي لو سبته فاضي' : '' })}
            {F({ k: 'oemCodes', label: 'كود دولي (OEM) — افصل بفاصلة', className: 'inp mono', placeholder: '04E 905 612، 101 905 601' })}
            {F({ k: 'name', label: 'اسم الصنف', full: true, required: true, autoFocus: true })}
            <div className="field"><label>التصنيف</label>
              <input className="inp" list="cats" value={f.category} onChange={set('category')} />
              <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist></div>
            {F({ k: 'brand', label: 'الماركة / بلد الصنع' })}
            <div className="field full"><label>يركب على — كل موديل في سطر</label>
              <textarea className="inp" rows={3} value={f.fits} onChange={set('fits')} placeholder={'جولف 7 (2013–2020)\nأوكتافيا A7 1.4 TSI'} /></div>
            {F({ k: 'cost', label: 'سعر الشراء', type: 'number', min: 0, step: 'any' })}
            {F({ k: 'wholesalePrice', label: 'سعر الجملة', type: 'number', min: 0, step: 'any' })}
            {F({ k: 'retailPrice', label: `سعر المستهلك${margin !== null ? ` — مكسب ${margin}%` : ''}`, type: 'number', min: 0, step: 'any', required: true })}
            {F({ k: 'minQty', label: 'الحد الأدنى للرصيد', type: 'number', min: 0 })}
            {F({ k: 'shelf', label: 'رقم الرف' })}
            {F({ k: 'qty', label: isNew ? 'الرصيد الافتتاحي' : 'الرصيد', type: 'number' })}
            {F({ k: 'barcode', label: 'باركود', full: true, className: 'inp mono', placeholder: 'امسح باركود العلبة' })}
          </div>
          {error && <div className="err">{error}</div>}
        </div>
        <div className="mf"><button className="btn pri" disabled={busy}>{busy ? 'جاري الحفظ…' : 'حفظ'}</button><button type="button" className="btn" onClick={onClose}>إلغاء</button></div>
      </form>
    </div>
  );
}
