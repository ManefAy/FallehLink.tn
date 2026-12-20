import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ASSETS } from '../lib/constants';
import { getHomePathForRole } from '../components/layout/Navbar';

const DEMO_ACCOUNTS = [
  { label: 'Client (Salma)', email: 'client@fellahlink.tn', roleBadge: 'Client' },
  {
    label: 'Agriculteur vérifié (Sfax)',
    email: 'agriculteur.sfax@fellahlink.tn',
    roleBadge: 'Vérifié',
  },
  {
    label: 'Agriculteur en attente',
    email: 'agriculteur.attente@fellahlink.tn',
    roleBadge: 'En attente',
  },
  { label: 'Administrateur', email: 'admin@fellahlink.tn', roleBadge: 'Admin' },
];

export function LoginPage() {
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login({ email: email.trim(), password });
      notify(`Bienvenue, ${data.user?.prenom || data.user?.nom_complet} !`, 'success');
      const from = location.state?.from?.pathname;
      navigate(from || getHomePathForRole(data.user?.role), { replace: true });
    } catch (err) {
      setError(err?.message || 'Identifiants invalides.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoAccount(demoEmail) {
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="glass-panel grid overflow-hidden rounded-[2.25rem] shadow-2xl lg:grid-cols-12">
        {/* Left Visual Panel */}
        <div className="relative hidden overflow-hidden lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
          <img
            src={ASSETS.farmerOrchard}
            alt="Oliveraies tunisiennes"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/85 via-emerald-950/75 to-emerald-950/92" />

          <div className="relative z-10 p-10 text-white">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md">
              <Sprout className="h-4 w-4 text-amber-300" />
              FellahLink Tunisie
            </div>
            <h1 className="mt-6 text-3xl font-bold leading-snug text-white">
              Connectez-vous à votre espace circuit court.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/85">
              Accédez à votre panier et vos commandes client, pilotez vos récoltes et ventes
              agricoles, ou gérez la plateforme en tant qu&apos;administrateur.
            </p>
          </div>

          <div className="relative z-10 p-10 pt-0 text-xs text-emerald-100/85">
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-md ring-1 ring-white/15">
              <p className="flex items-center gap-1.5 font-bold text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                Séparation stricte des rôles
              </p>
              <p className="mt-1 leading-relaxed">
                Un compte Agriculteur est dédié à la vente et aux récoltes. Pour effectuer des
                achats personnels, utilisez un compte Client distinct.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <h2 className="text-2xl font-bold text-emerald-950 sm:text-3xl">Connexion</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Pas encore de compte ?{' '}
            <Link
              to="/inscription"
              className="font-bold text-emerald-800 underline decoration-emerald-400 underline-offset-4 hover:text-emerald-600"
            >
              Créer un compte gratuitement
            </Link>
          </p>

          {error && (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700" htmlFor="login-email">
                Adresse e-mail
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemple@fellahlink.tn"
                  className="w-full rounded-2xl border border-emerald-900/15 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700" htmlFor="login-password">
                Mot de passe
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-emerald-900/15 bg-white py-3 pl-10 pr-11 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700"
                  aria-label="Afficher ou masquer le mot de passe"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <Link
                to="/mot-de-passe-oublie"
                className="mt-1.5 inline-block text-[11px] font-bold text-emerald-800 hover:underline"
              >
                Mot de passe oublié ?
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-fellah-gradient mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Se connecter
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Accounts matching DatabaseSeeder.php */}
          <div className="mt-8 border-t border-slate-200/80 pt-6">
            <p className="text-xs font-bold text-slate-500">
              Accès rapide démonstration (mot de passe : <code>password123</code>)
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemoAccount(acc.email)}
                  className="flex items-center justify-between rounded-2xl border border-emerald-900/12 bg-emerald-50/50 px-3.5 py-2 text-left text-xs transition hover:border-emerald-400 hover:bg-emerald-50"
                >
                  <span className="font-semibold text-slate-800">{acc.label}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-emerald-800 shadow-2xs">
                    {acc.roleBadge}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
