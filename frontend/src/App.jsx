import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthContext.jsx';
import AppLayout from './layout/AppLayout.jsx';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Users from './pages/Users.jsx';
import Items from './pages/Items.jsx';
import Pos from './pages/Pos.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import { NAV } from './layout/nav.js';

function RequirePerm({ perm, children }) {
  const { can } = useAuth();
  if (perm && !can(perm)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, ready } = useAuth();
  if (!ready) return <div className="loading">جاري التحميل…</div>;
  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }
  const pages = NAV.flatMap((g) => g.items).filter((i) => !['/', '/users', '/items', '/pos'].includes(i.path));
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path="users" element={<RequirePerm perm="users.manage"><Users /></RequirePerm>} />
        <Route path="items" element={<Items />} />
        <Route path="pos" element={<RequirePerm perm="sales.create"><Pos /></RequirePerm>} />
        {pages.map((p) => (
          <Route key={p.path} path={p.path.slice(1)}
            element={<RequirePerm perm={p.perm}><ComingSoon title={p.label} icon={p.icon} /></RequirePerm>} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
