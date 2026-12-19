import { useCallback, useEffect, useState } from 'react';
import { Loader2, Package, Power, ShoppingBag } from 'lucide-react';
import { api } from '../../lib/api';
import { COMMANDE_STATUTS, formatTnd } from '../../lib/constants';
import { useToast } from '../../context/ToastContext';

export function AdminModerationTab({ onChanged }) {
  const { notify } = useToast();
  const [articles, setArticles] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [artRes, cmdRes] = await Promise.all([
        api.catalogue.articles({ per_page: 30 }),
        api.commandes.list({ per_page: 20 }),
      ]);
      setArticles(artRes?.data || []);
      setCommandes(cmdRes?.data || []);
    } catch (err) {
      notify(err?.message || 'Impossible de charger les données de modération.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleToggleArticle(art) {
    setTogglingId(art.id);
    try {
      await api.admin.toggleArticle(art.id, { est_actif: !art.est_actif });
      notify(
        art.est_actif
          ? `Annonce « ${art.nom} » suspendue.`
          : `Annonce « ${art.nom} » réactivée.`,
        'info'
      );
      loadData();
      onChanged?.();
    } catch (err) {
      notify(err?.message || 'Erreur lors de la modération.', 'error');
    } finally {
      setTogglingId(null);
    }
  }

  if (loading) {
    return (
      <div className="glass-panel flex items-center justify-center gap-2 rounded-3xl p-10 text-sm font-semibold text-emerald-900">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
        Chargement de la modération...
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Published Articles Moderation */}
      <div className="glass-panel rounded-3xl p-6 lg:col-span-6">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-emerald-700" />
          <h2 className="font-display text-xl font-bold text-emerald-950">
            Modération des Annonces ({articles.length})
          </h2>
        </div>

        <div className="mt-4 space-y-3">
          {articles.length === 0 ? (
            <p className="text-xs text-slate-500">Aucune annonce active trouvée.</p>
          ) : (
            articles.map((art) => (
              <div
                key={art.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-900/10 bg-white/85 p-3.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900">{art.nom}</p>
                  <p className="text-slate-500">
                    {art.agriculteur?.profil_agriculteur?.nom_exploitation || art.agriculteur?.nom_complet}{' '}
                    · {formatTnd(art.prix_unitaire)} / {art.unite}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={togglingId === art.id}
                  onClick={() => handleToggleArticle(art)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                    art.est_actif
                      ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                      : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  {art.est_actif ? 'Suspendre' : 'Activer'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Platform Orders Overview */}
      <div className="glass-panel rounded-3xl p-6 lg:col-span-6">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-amber-600" />
          <h2 className="font-display text-xl font-bold text-emerald-950">
            Commandes Récentes ({commandes.length})
          </h2>
        </div>

        <div className="mt-4 space-y-3">
          {commandes.length === 0 ? (
            <p className="text-xs text-slate-500">Aucune commande enregistrée.</p>
          ) : (
            commandes.map((cmd) => {
              const st = COMMANDE_STATUTS[cmd.statut] || {
                label: cmd.statut,
                className: 'bg-slate-100 text-slate-800',
              };
              return (
                <div
                  key={cmd.id}
                  className="rounded-2xl border border-emerald-900/10 bg-white/85 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-extrabold text-emerald-950">
                      {cmd.numero_commande}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${st.className}`}>
                      {st.label}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600">
                    Client : <strong>{cmd.client?.nom_complet}</strong> → Ferme :{' '}
                    <strong>
                      {cmd.agriculteur?.profil_agriculteur?.nom_exploitation ||
                        cmd.agriculteur?.nom_complet}
                    </strong>
                  </p>
                  <div className="mt-2 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-1.5 text-[11px]">
                    <span>Total : {formatTnd(cmd.montant_total)}</span>
                    <span className="font-bold text-emerald-800">
                      Commission : {formatTnd(cmd.montant_commission)}
                    </span>
                    <span className="font-bold text-amber-800">
                      Contribution : {formatTnd(cmd.contribution_plateforme)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
