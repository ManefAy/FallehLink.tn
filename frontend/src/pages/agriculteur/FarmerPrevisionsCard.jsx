import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, BrainCircuit, Loader2, RefreshCw, TrendingUp } from 'lucide-react';
import { api } from '../../lib/api';

const NIVEAU_STYLES = {
  critique: 'border-rose-200 bg-rose-50/80 text-rose-800',
  attention: 'border-amber-200 bg-amber-50/80 text-amber-800',
};

const TYPE_LABELS = {
  RUPTURE: 'Rupture',
  RUPTURE_IMMINENTE: 'Rupture imminente',
  STOCK_FAIBLE: 'Stock faible',
  RISQUE_INVENDU: "Risque d'invendu",
  INVENDU: 'Invendu',
};

/**
 * Demand forecast (7 days) and stock / unsold alerts computed by the FastAPI AI service.
 */
export function FarmerPrevisionsCard() {
  const [prevision, setPrevision] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState(null);

  const charger = useCallback(async () => {
    setLoading(true);
    setErreur(null);
    try {
      setPrevision(await api.agriculteur.previsions());
    } catch (err) {
      setErreur(err?.message || 'Prévisions indisponibles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  const produits = prevision?.produits || [];
  const alertes = produits.flatMap((p) => (p.alertes || []).map((a) => ({ ...a, produit: p.nom })));
  const horsLigne = prevision?.source === 'estimation_locale';

  return (
    <div className="glass-panel rounded-3xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-emerald-950">
            <BrainCircuit className="h-5 w-5 text-emerald-600" />
            Prévision de la demande (IA)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Ventes attendues sur les {prevision?.horizon_jours ?? 7} prochains jours, calculées à partir de
            vos 8 dernières semaines.
          </p>
        </div>
        <button
          type="button"
          onClick={charger}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-900 hover:bg-emerald-100"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Actualiser
        </button>
      </div>

      {horsLigne && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs font-medium text-amber-900">
          Le service IA est hors ligne : estimation simple par moyenne des ventes.
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 p-8 text-sm font-semibold text-emerald-900">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          Calcul des prévisions...
        </div>
      ) : erreur ? (
        <div className="mt-4 rounded-2xl bg-rose-50 p-4 text-xs font-medium text-rose-800">{erreur}</div>
      ) : produits.length === 0 ? (
        <div className="mt-4 rounded-2xl bg-emerald-50/70 p-5 text-xs font-medium text-emerald-900">
          Publiez des produits pour obtenir des prévisions.
        </div>
      ) : (
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="overflow-x-auto lg:col-span-7">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Produit</th>
                  <th className="py-2 pr-3">Demande prévue</th>
                  <th className="py-2 pr-3">Stock</th>
                  <th className="py-2 pr-3">Couverture</th>
                  <th className="py-2">Confiance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-100">
                {produits.map((p) => (
                  <tr key={p.produit_id}>
                    <td className="py-2.5 pr-3 font-bold text-slate-900">{p.nom}</td>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-1 font-extrabold text-emerald-900">
                        <TrendingUp className="h-3.5 w-3.5" />
                        {Number(p.demande_prevue).toLocaleString('fr-TN')} {p.unite}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      {Number(p.stock_disponible).toLocaleString('fr-TN')} {p.unite}
                    </td>
                    <td className="py-2.5 pr-3">
                      {p.jours_couverture == null ? '—' : `${p.jours_couverture} j`}
                    </td>
                    <td className="py-2.5">{Math.round((p.indice_confiance || 0) * 100)} %</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5">
            <h3 className="text-sm font-bold text-emerald-950">Alertes stock & invendus</h3>
            {alertes.length === 0 ? (
              <div className="mt-3 rounded-2xl bg-emerald-50/70 p-4 text-xs font-medium text-emerald-900">
                Aucune alerte : votre stock correspond à la demande prévue.
              </div>
            ) : (
              <ul className="mt-3 space-y-2">
                {alertes.map((a, i) => (
                  <li
                    key={`${a.produit}-${a.type}-${i}`}
                    className={`rounded-2xl border px-4 py-3 text-xs ${NIVEAU_STYLES[a.niveau] || NIVEAU_STYLES.attention}`}
                  >
                    <p className="flex items-center gap-1.5 font-extrabold">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {TYPE_LABELS[a.type] || a.type} · {a.produit}
                    </p>
                    <p className="mt-1 font-medium">{a.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
