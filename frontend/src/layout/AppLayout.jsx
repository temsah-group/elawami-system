import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import { NAV } from './nav.js';

const ROLE_LABEL = { owner: 'صاحب المحل', staff: 'بائع' };

export default function AppLayout() {
  const { user, logout, can } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [dark, setDark] = useState(() => localStorage.getItem('alawami.dark') === '1');
  const [zoom, setZoom] = useState(() => Number(localStorage.getItem('alawami.zoom')) || 0);
  const [now, setNow] = useState(new Date());

  useEffect(() => { document.body.classList.toggle('dark', dark); localStorage.setItem('alawami.dark', dark ? '1' : '0'); }, [dark]);
  useEffect(() => { document.documentElement.style.fontSize = `${15 + zoom * 1.5}px`; localStorage.setItem('alawami.zoom', String(zoom)); }, [zoom]);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);

  useEffect(() => {
    const keys = { F1: '/pos', F2: '/returns', F3: '/items' };
    const onKey = (e) => { if (keys[e.key]) { e.preventDefault(); navigate(keys[e.key]); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  const groups = NAV.map((g) => ({ ...g, items: g.items.filter((i) => !i.perm || can(i.perm)) }))
    .filter((g) => g.items.length);
  const current = NAV.flatMap((g) => g.items).find((i) => i.path === pathname);

  return (
    <div id="app">
      <aside>
        <div className="logo"><div className="mark">ع</div><div><h1>العوامي</h1><small>قطع غيار ألماني</small></div></div>
        <nav>
          {groups.map((g, gi) => (
            <div key={gi}>
              {g.group && <div className="grp">{g.group}</div>}
              {g.items.map((i) => (
                <NavLink key={i.path} to={i.path} end className={({ isActive }) => (isActive ? 'on' : '')}>
                  <span className="ic"><Icon name={i.icon} /></span>{i.label}
                  {i.kbd && <span className="kbd">{i.kbd}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="foot">
          <div className="av" style={user.role === 'staff' ? { background: 'var(--blue)' } : undefined}>{user.name.trim().split(/\s+/).pop().charAt(0)}</div>
          <div>
            <div style={{ color: 'var(--ink)', fontWeight: 600 }}>{user.name} — {ROLE_LABEL[user.role]}</div>
            <a onClick={logout}>تسجيل خروج</a>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <h2>{current?.label || 'الرئيسية'}</h2>
          <span className="sp" />
          <span className="chip">الفرع الرئيسي</span>
          <span className="chip">{now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })} • {now.toLocaleDateString('en-GB')}</span>
          <div className="tgl" title="حجم الخط">
            <button onClick={() => setZoom((z) => Math.max(-1, z - 1))} style={{ fontSize: 12 }}>أ</button>
            <button onClick={() => setZoom((z) => Math.min(3, z + 1))} style={{ fontSize: 17 }}>أ</button>
          </div>
          <button className="btn icon" onClick={() => setDark((d) => !d)} title="الوضع الليلي">
            <Icon name={dark ? 'sun' : 'moon'} />
          </button>
        </header>
        <div className="content"><Outlet /></div>
      </main>
    </div>
  );
}
