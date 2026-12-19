import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../lib/constants';
import { getHomePathForRole } from '../layout/Navbar';

export function ProtectedRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="glass-panel flex items-center gap-3 rounded-2xl px-6 py-4 text-sm font-medium text-emerald-900">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          Vérification de votre session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/connexion" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass-panel rounded-3xl p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Accès réservé</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Votre compte est connecté en tant que{' '}
            <strong className="text-emerald-900">{ROLE_LABELS[role] || role}</strong>. Cet espace
            est réservé aux comptes{' '}
            <strong>{allowedRoles.map((r) => ROLE_LABELS[r] || r).join(' / ')}</strong>.
          </p>
          <a
            href={getHomePathForRole(role)}
            className="bg-fellah-gradient mt-6 inline-flex items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold text-white shadow-md"
          >
            Aller vers mon espace
          </a>
        </div>
      </div>
    );
  }

  return children;
}
