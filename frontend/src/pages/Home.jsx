import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import Icon from '../components/Icon.jsx';

export default function Home() {
  const navigate = useNavigate();
  const { user, can } = useAuth();
  const tiles = [
    { to: '/pos', icon: 'cart', label: 'فاتورة بيع جديدة', sub: 'F1', main: true, perm: 'sales.create' },
    { to: '/returns', icon: 'undo', label: 'مرتجع', sub: 'F2', perm: 'returns.create' },
    { to: '/items', icon: 'search', label: 'استعلام عن صنف', sub: 'F3' },
    { to: '/cash', icon: 'wallet', label: 'تسجيل نثريات', sub: 'مصروف من الدرج', perm: 'expenses.create' },
  ].filter((t) => !t.perm || can(t.perm));
  return (
    <section>
      <p className="muted" style={{ marginTop: 0 }}>أهلاً {user.name} 👋</p>
      <div className="quick">
        {tiles.map((t) => (
          <button key={t.to} className={t.main ? 'main' : ''} onClick={() => navigate(t.to)}>
            <span className="qi"><Icon name={t.icon} /></span><span>{t.label}<small>{t.sub}</small></span>
          </button>
        ))}
      </div>
      <div className="card soon"><Icon name="chart" /><h3>ملخص اليوم</h3>المبيعات والنثريات والأصناف اللي قربت تخلص هتظهر هنا لما نبني شاشة البيع.</div>
    </section>
  );
}
