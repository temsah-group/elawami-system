import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Icon from '../components/Icon.jsx';

const ROLE_LABEL = { owner: 'صاحب المحل', staff: 'بائع' };
const empty = { name: '', username: '', password: '', role: 'staff' };

export default function Users() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => api('/users').then((d) => setUsers(d.users)).catch((e) => setMsg({ type: 'err', text: e.message }));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    try {
      await api('/users', { method: 'POST', body: form });
      setForm(empty); setMsg({ type: 'ok', text: 'اتضاف المستخدم' }); load();
    } catch (err) { setMsg({ type: 'err', text: err.message }); }
  };

  const toggle = async (u) => {
    try { await api(`/users/${u.id}`, { method: 'PATCH', body: { active: !u.active } }); load(); }
    catch (err) { setMsg({ type: 'err', text: err.message }); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="grid users-grid">
      <div className="card">
        <h3><Icon name="users" /> المستخدمين</h3>
        <table>
          <thead><tr><th>الاسم</th><th>اسم المستخدم</th><th>الدور</th><th>آخر دخول</th><th>الحالة</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td><b>{u.name}</b></td>
                <td className="mono">{u.username}</td>
                <td><span className={`chip ${u.role === 'owner' ? 'g' : 'b'}`}>{ROLE_LABEL[u.role]}</span></td>
                <td className="muted num">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString('en-GB') : '—'}</td>
                <td>{u.active ? <span className="chip g">شغال</span> : <span className="chip r">موقوف</span>}</td>
                <td>{u.id !== me.id && <button className="btn sm" onClick={() => toggle(u)}>{u.active ? 'إيقاف' : 'تفعيل'}</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form className="card" onSubmit={add}>
        <h3>مستخدم جديد</h3>
        <div className="field"><label>الاسم</label><input className="inp" value={form.name} onChange={set('name')} required /></div>
        <div className="field"><label>اسم المستخدم (إنجليزي)</label><input className="inp ltr" value={form.username} onChange={set('username')} required /></div>
        <div className="field"><label>كلمة السر (6 حروف على الأقل)</label><input className="inp" type="password" value={form.password} onChange={set('password')} required minLength={6} /></div>
        <div className="field"><label>الدور</label>
          <select className="inp" value={form.role} onChange={set('role')}><option value="staff">بائع</option><option value="owner">صاحب المحل</option></select>
        </div>
        {msg.text && <div className={msg.type === 'err' ? 'err' : 'note'}>{msg.text}</div>}
        <button className="btn pri w100"><Icon name="plus" /> إضافة</button>
      </form>
    </div>
  );
}
