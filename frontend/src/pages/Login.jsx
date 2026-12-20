import { useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';
import Icon from '../components/Icon.jsx';

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try { await login(username, password); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div id="login">
      <form className="login-box" onSubmit={submit}>
        <div className="logo"><div className="mark">ع</div><div><h1>العوامي لقطع غيار السيارات</h1><small>الفرع الرئيسي — شارع الغابة أمام الكرافانات</small></div></div>
        <p className="muted" style={{ margin: '18px 0' }}>سجّل دخولك عشان تبدأ الشغل</p>
        <div className="field">
          <label htmlFor="u">اسم المستخدم</label>
          <input id="u" className="inp ltr" autoFocus autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="p">كلمة السر</label>
          <div className="pw-wrap">
            <input id="p" className="inp" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="x" onClick={() => setShow((s) => !s)} title="إظهار كلمة السر"><Icon name="eye" /></button>
          </div>
        </div>
        {error && <div className="err">{error}</div>}
        <button className="btn pri lg w100" disabled={busy || !username || !password}>{busy ? 'جاري الدخول…' : 'تسجيل الدخول'}</button>
      </form>
    </div>
  );
}
