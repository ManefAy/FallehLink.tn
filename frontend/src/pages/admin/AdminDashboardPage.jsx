import { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  BarChart3,
  Coins,
  Loader2,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../../lib/api';
import { formatTnd } from '../../lib/constants';
import { AdminVerificationsTab } from './AdminVerificationsTab';
import { AdminModerationTab } from './AdminModerationTab';
import { AdminReferentielsTab } from './AdminReferentielsTab';
import { AdminUtilisateursTab } from './AdminUtilisateursTab';

const TABS = [
  { id: 'overview', label: 'Tableau de bord', icon: BarChart3 },
  { id: 'verifications', label: 'Vérifications agriculteurs', icon: ShieldCheck },
  { id: 'moderation', label: 'Modération & Commandes', icon: Package },
  { id: 'utilisateurs', label: 'Comptes & Suspensions', icon: Users },
  { id: 'referentiels', label: 'Catégories & Zones', icon: MapPin },
];

export function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.admin.dashboard();
      setStats(res);
    } catch {
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const users = stats?.utilisateurs || {};
  const catalogue = stats?.catalogue || {};
  const finances = stats?.finances || {};

  const financeChartData = [
    { name: 'Volume Produits', montant: Number(finances.volume_produits_tnd || 0) },
    { name: 'Commissions', montant: Number(finances.total_commissions_tnd || 0) },
    { name: 'Contribution', montant: Number(finances.contribution_plateforme_tnd || 0) },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="bg-fellah-gradient rounded-[2rem] p-6 text-white shadow-xl sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-100">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
          Administration Plateforme
        </span>
        <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
          Pilotage Global FellahLink
        </h1>
        <p className="mt-1 text-xs text-emerald-100/85 sm:text-sm">
          Contrôlez les justificatifs des producteurs, modérez le catalogue et suivez les
          commissions en temps réel.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-white text-emerald-950 shadow-md'
                    : 'bg-white/12 text-white hover:bg-white/22'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
                {tab.id === 'verifications' && Number(users.agriculteurs_en_attente) > 0 && (
                  <span className="ml-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-amber-950">
                    {users.agriculteurs_en_attente}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="mt-8">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {loading ? (
              <div className="glass-panel flex items-center justify-center gap-2 rounded-3xl p-12 text-sm font-semibold text-emerald-900">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
                Chargement des statistiques globales...
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      label: 'Clients inscrits',
                      value: users.clients ?? 0,
                      icon: Users,
                      accent: 'bg-sky-100 text-sky-800',
                    },
                    {
                      label: 'Agriculteurs vérifiés',
                      value: `${users.agriculteurs_verifies ?? 0} / ${users.agriculteurs_total ?? 0}`,
                      icon: BadgeCheck,
                      accent: 'bg-emerald-100 text-emerald-800',
                    },
                    {
                      label: 'Dossiers en attente',
                      value: users.agriculteurs_en_attente ?? 0,
                      icon: ShieldCheck,
                      accent: 'bg-amber-100 text-amber-800',
                    },
                    {
                      label: 'Articles actifs',
                      value: catalogue.articles_actifs ?? 0,
                      icon: Package,
                      accent: 'bg-teal-100 text-teal-800',
                    },
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <div key={card.label} className="glass-panel rounded-3xl p-5">
                        <div
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${card.accent}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <p className="mt-3 text-xs font-semibold text-slate-500">{card.label}</p>
                        <p className="mt-1 text-2xl font-extrabold text-emerald-950">{card.value}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Finances & Chart */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="glass-panel rounded-3xl p-6 lg:col-span-5 space-y-4">
                    <h2 className="font-display text-xl font-bold text-emerald-950">
                      Performance Financière
                    </h2>
                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between rounded-2xl bg-white/85 p-3.5">
                        <span className="inline-flex items-center gap-2 font-semibold text-slate-600">
                          <ShoppingBag className="h-4 w-4 text-emerald-700" />
                          Commandes actives
                        </span>
                        <strong className="text-base text-slate-900">
                          {finances.nombre_commandes ?? 0}
                        </strong>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-white/85 p-3.5">
                        <span className="inline-flex items-center gap-2 font-semibold text-slate-600">
                          <Coins className="h-4 w-4 text-sky-700" />
                          Volume brut produits (GMV)
                        </span>
                        <strong className="text-base text-slate-900">
                          {formatTnd(finances.volume_produits_tnd)}
                        </strong>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-emerald-50 p-3.5">
                        <span className="font-bold text-emerald-900">Commissions perçues</span>
                        <strong className="text-base text-emerald-950">
                          {formatTnd(finances.total_commissions_tnd)}
                        </strong>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl bg-amber-50 p-3.5">
                        <span className="font-bold text-amber-900">
                          Contribution plateforme nette
                        </span>
                        <strong className="text-base text-amber-950">
                          {formatTnd(finances.contribution_plateforme_tnd)}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
                    <h2 className="font-display text-xl font-bold text-emerald-950">
                      Synthèse Financière (TND)
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Comparaison du volume brut, des commissions et de la contribution nette
                    </p>
                    <div className="mt-4 h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={financeChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
                          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip
                            formatter={(v) => [`${v} TND`, 'Montant']}
                            contentStyle={{
                              borderRadius: '14px',
                              border: '1px solid #d1fae5',
                              fontSize: '12px',
                            }}
                          />
                          <Bar dataKey="montant" fill="#1f5f2e" radius={[12, 12, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'verifications' && <AdminVerificationsTab onChanged={loadDashboard} />}

        {activeTab === 'moderation' && <AdminModerationTab onChanged={loadDashboard} />}

        {activeTab === 'utilisateurs' && <AdminUtilisateursTab onChanged={loadDashboard} />}

        {activeTab === 'referentiels' && <AdminReferentielsTab />}
      </div>
    </div>
  );
}
