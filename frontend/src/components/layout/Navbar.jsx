import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BadgeCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Store,
  Tractor,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROLE_LABELS, USER_ROLES } from '../../lib/constants';

export function Navbar() {
  const { user, isAuthenticated, isClient, isAgriculteur, isAdmin, isVerifiedFarmer, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Accueil', end: true },
    { to: '/catalogue', label: 'Catalogue' },
    { to: '/agriculteurs', label: 'Producteurs' },
  ];

  if (isClient) {
    navItems.push(
      { to: '/client/panier', label: 'Panier', icon: ShoppingBasket },
      { to: '/client/commandes', label: 'Mes commandes' },
      { to: '/client/assistant', label: 'Assistant IA' }
    );
  }

  if (isAgriculteur) {
    navItems.push({ to: '/agriculteur/dashboard', label: 'Espace Agriculteur', icon: Tractor });
  }

  if (isAdmin) {
    navItems.push({ to: '/admin/dashboard', label: 'Administration', icon: ShieldCheck });
  }

  async function handleLogout() {
    await logout();
    notify('Vous êtes déconnecté.', 'info');
    setMobileOpen(false);
    navigate('/');
  }

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-emerald-900 text-white shadow-sm'
        : 'text-slate-700 hover:bg-emerald-100/70 hover:text-emerald-950'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/10 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="bg-fellah-gradient flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-md shadow-emerald-900/20 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
            <Sprout className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="font-display text-xl font-bold tracking-tight text-emerald-950">
              Fellah<span className="text-amber-600">Link</span>
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-emerald-800/75">
              Tunisie · Circuit court vérifié
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigation principale">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {Icon && <Icon className="h-4 w-4" />}
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Auth Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-white">
                  {(user?.prenom?.[0] || user?.name?.[0] || 'U').toUpperCase()}
                </div>
                <div className="text-xs leading-tight">
                  <div className="flex items-center gap-1 font-semibold text-slate-900">
                    <span>{user?.prenom || user?.name}</span>
                    {isVerifiedFarmer && (
                      <BadgeCheck
                        className="h-3.5 w-3.5 text-emerald-600"
                        title="Producteur vérifié"
                      />
                    )}
                  </div>
                  <span className="text-[11px] text-emerald-800/80">
                    {ROLE_LABELS[user?.role] || user?.role}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link
                to="/connexion"
                className="rounded-full px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-100/70"
              >
                Connexion
              </Link>
              <Link
                to="/inscription"
                className="bg-fellah-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-900/20 transition hover:brightness-110"
              >
                <Store className="h-4 w-4" />
                Créer un compte
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-xl border border-emerald-900/10 bg-white/80 p-2 text-emerald-950 md:hidden"
          aria-label="Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-emerald-950/10 bg-white/95 px-4 pb-5 pt-3 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={linkClass}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>

            <div className="mt-4 border-t border-slate-200/80 pt-4">
              {isAuthenticated ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-900 text-sm font-bold text-white">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {user?.prenom || user?.name}
                      </p>
                      <p className="text-xs text-emerald-700">
                        {ROLE_LABELS[user?.role] || user?.role}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Quitter
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/connexion"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-emerald-900/15 py-2.5 text-center text-sm font-semibold text-emerald-950"
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/inscription"
                    onClick={() => setMobileOpen(false)}
                    className="bg-fellah-gradient rounded-xl py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Inscription
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function getHomePathForRole(role) {
  if (role === USER_ROLES.AGRICULTEUR) return '/agriculteur/dashboard';
  if (role === USER_ROLES.ADMINISTRATEUR) return '/admin/dashboard';
  if (role === USER_ROLES.CLIENT) return '/catalogue';
  return '/';
}
