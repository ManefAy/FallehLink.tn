import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  BarChart3,
  Bot,
  Coins,
  Loader2,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  TrendingDown,
  Wallet,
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
import { formatTnd, VERIFICATION_BADGES } from '../../lib/constants';
import { useAuth } from '../../context/AuthContext';
import { FarmerArticlesTab } from './FarmerArticlesTab';
import { FarmerRecoltesTab } from './FarmerRecoltesTab';
import { FarmerCommandesTab } from './FarmerCommandesTab';
import { FarmerDiagnosticTab } from './FarmerDiagnosticTab';
import { FarmerProfilTab } from './FarmerProfilTab';
import { FarmerPrevisionsCard } from './FarmerPrevisionsCard';

const TABS = [
  { id: 'overview', label: "Vue d'ensemble", icon: BarChart3 },
  { id: 'articles', label: 'Produits & Paniers', icon: Package },
  { id: 'recoltes', label: 'Récoltes & Invendus', icon: Sprout },
  { id: 'commandes', label: 'Commandes reçues', icon: ShoppingBag },
  { id: 'diagnostic', label: 'Diagnostic IA', icon: Bot },
  { id: 'profil', label: 'Profil & Vérification', icon: ShieldCheck },
];

export function AgriculteurDashboardPage() {
  const { user, isVerifiedFarmer } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [loadingDash, setLoadingDash] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoadingDash(true);
    try {
      const res = await api.agriculteur.dashboard();
      setDashboard(res);
    } catch {
      setDashboard(null);
    } finally {
      setLoadingDash(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const profil = user?.profil_agriculteur;
  const verifBadge =
    VERIFICATION_BADGES[profil?.statut_verification] || VERIFICATION_BADGES.EN_ATTENTE;
  const kpi = dashboard?.indicateurs || {};
  const stockAlerts = dashboard?.articles_stock_faible || [];
  const zonesData = dashboard?.commandes_par_zone || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="bg-fellah-gradient rounded-[2rem] p-6 text-white shadow-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-100">
                Espace Agriculteur
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${verifBadge.className}`}
              >
                {isVerifiedFarmer && <BadgeCheck className="h-3.5 w-3.5" />}
                {verifBadge.label}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
              {profil?.nom_exploitation || user?.nom_complet}
            </h1>
            <p className="mt-1 text-xs text-emerald-100/85 sm:text-sm">
              {[profil?.delegation, profil?.gouvernorat || user?.gouvernorat]
                .filter(Boolean)
                .join(', ')}{' '}
              · Pilotez vos récoltes, vos ventes et votre diagnostic foliaire IA.
            </p>
          </div>

          {!isVerifiedFarmer && (
            <button
              type="button"
              onClick={() => setActiveTab('profil')}
              className="bg-harvest-gradient rounded-full px-5 py-2.5 text-xs font-bold text-white shadow-lg"
            >
              Déposer mon justificatif →
            </button>
          )}
        </div>

        {/* Navigation Tabs */}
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
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {loadingDash ? (
              <div className="glass-panel flex items-center justify-center gap-2 rounded-3xl p-12 text-sm font-semibold text-emerald-900">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
                Calcul de vos indicateurs...
              </div>
            ) : (
              <>
                {/* KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {[
                    {
                      label: 'Commandes valides',
                      value: kpi.nombre_commandes ?? 0,
                      icon: ShoppingBag,
                      accent: 'bg-emerald-100 text-emerald-800',
                    },
                    {
                      label: 'CA livré (en cours : ' + formatTnd(kpi.chiffre_affaires_en_cours) + ')',
                      value: formatTnd(kpi.chiffre_affaires_brut),
                      icon: Coins,
                      accent: 'bg-sky-100 text-sky-800',
                    },
                    {
                      label: 'Commissions (commandes livrées)',
                      value: formatTnd(kpi.total_commissions),
                      icon: BarChart3,
                      accent: 'bg-amber-100 text-amber-800',
                    },
                    {
                      label: 'Revenu net agriculteur',
                      value: formatTnd(kpi.revenu_net_agriculteur),
                      icon: Wallet,
                      accent: 'bg-emerald-900 text-white',
                    },
                    {
                      label: 'Quantité invendue',
                      value: `${kpi.quantite_invendue_totale ?? 0} u.`,
                      icon: TrendingDown,
                      accent: 'bg-rose-100 text-rose-800',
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
                        <p className="mt-1 text-xl font-extrabold text-emerald-950">{card.value}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Chart & Low Stock Alerts */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
                    <h2 className="font-display text-xl font-bold text-emerald-950">
                      Ventes par zone de livraison
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Répartition de votre chiffre d&apos;affaires produits (TND)
                    </p>

                    {zonesData.length === 0 ? (
                      <div className="flex h-60 items-center justify-center text-xs text-slate-500">
                        Aucune vente enregistrée pour le moment.
                      </div>
                    ) : (
                      <div className="mt-4 h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={zonesData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#d1fae5" />
                            <XAxis dataKey="zone" tick={{ fontSize: 11 }} />
                            <YAxis tick={{ fontSize: 11 }} />
                            <Tooltip
                              formatter={(val) => [`${val} TND`, 'Montant']}
                              contentStyle={{
                                borderRadius: '14px',
                                border: '1px solid #d1fae5',
                                fontSize: '12px',
                              }}
                            />
                            <Bar dataKey="montant_total" fill="#1f5f2e" radius={[10, 10, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
                    <h2 className="font-display text-xl font-bold text-emerald-950">
                      Alertes Stock Faible (≤ 5)
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Articles actifs nécessitant un réapprovisionnement
                    </p>

                    {stockAlerts.length === 0 ? (
                      <div className="mt-6 rounded-2xl bg-emerald-50/70 p-5 text-xs font-medium text-emerald-900">
                        Tous vos articles actifs disposent d&apos;un stock confortable.
                      </div>
                    ) : (
                      <ul className="mt-4 space-y-2.5">
                        {stockAlerts.map((art) => (
                          <li
                            key={art.id}
                            className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs"
                          >
                            <span className="flex items-center gap-2 font-bold text-slate-900">
                              <AlertTriangle className="h-4 w-4 text-amber-600" />
                              {art.nom}
                            </span>
                            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-extrabold text-rose-800">
                              {art.stock_disponible} {art.unite}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <FarmerPrevisionsCard />
              </>
            )}
          </div>
        )}

        {activeTab === 'articles' && (
          <FarmerArticlesTab
            isVerified={isVerifiedFarmer}
            defaultRegion={profil?.gouvernorat || user?.gouvernorat || 'Sfax'}
          />
        )}

        {activeTab === 'recoltes' && <FarmerRecoltesTab />}

        {activeTab === 'commandes' && <FarmerCommandesTab onUpdated={loadDashboard} />}

        {activeTab === 'diagnostic' && <FarmerDiagnosticTab />}

        {activeTab === 'profil' && (
          <FarmerProfilTab profil={profil} onProfilUpdated={loadDashboard} />
        )}
      </div>
    </div>
  );
}
