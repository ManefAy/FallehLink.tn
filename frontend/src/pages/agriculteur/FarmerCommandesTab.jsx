import { useCallback, useEffect, useState } from 'react';
import { Loader2, MapPin, Package, Truck, User } from 'lucide-react';
import { api } from '../../lib/api';
import { COMMANDE_STATUTS, formatTnd } from '../../lib/constants';
import { useToast } from '../../context/ToastContext';

const NEXT_STATUS_OPTIONS = [
  { value: 'CONFIRMEE', label: 'Confirmer' },
  { value: 'EN_PREPARATION', label: 'En préparation' },
  { value: 'EN_LIVRAISON', label: 'Expédier / En livraison' },
  { value: 'LIVREE', label: 'Marquer livrée' },
  { value: 'ANNULEE', label: 'Refuser / Annuler (restaure stock)' },
];

export function FarmerCommandesTab({ onUpdated }) {
  const { notify } = useToast();
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.agriculteur.commandes();
      setCommandes(res?.data || []);
    } catch (err) {
      notify(err?.message || 'Impossible de charger les commandes reçues.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function handleStatusChange(commandeId, statut) {
    setUpdatingId(commandeId);
    try {
      await api.agriculteur.updateStatutCommande(commandeId, statut);
      notify('Statut de commande mis à jour.', 'success');
      loadOrders();
      onUpdated?.();
    } catch (err) {
      notify(err?.message || 'Transition de statut refusée.', 'error');
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) {
    return (
      <div className="glass-panel flex items-center justify-center gap-2 rounded-3xl p-10 text-sm font-semibold text-emerald-900">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
        Chargement des commandes reçues...
      </div>
    );
  }

  if (commandes.length === 0) {
    return (
      <div className="glass-panel rounded-3xl p-12 text-center">
        <Package className="mx-auto h-10 w-10 text-emerald-600" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">Aucune commande reçue</h3>
        <p className="mt-1 text-xs text-slate-600">
          Dès qu&apos;un client commande vos produits, vous pourrez gérer la préparation ici.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {commandes.map((cmd) => {
        const meta = COMMANDE_STATUTS[cmd.statut] || {
          label: cmd.statut,
          className: 'bg-slate-100 text-slate-800',
        };
        const isClosed = cmd.statut === 'LIVREE' || cmd.statut === 'ANNULEE';

        return (
          <div key={cmd.id} className="glass-panel rounded-3xl p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-emerald-950">
                    {cmd.numero_commande}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.className}`}>
                    {meta.label}
                  </span>
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                    <User className="h-3.5 w-3.5 text-emerald-700" />
                    {cmd.client?.nom_complet}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    {cmd.mode_recuperation === 'LIVRAISON' ? (
                      <>
                        <Truck className="h-3.5 w-3.5 text-emerald-700" />
                        {cmd.zone_livraison?.nom_zone || 'Livraison'}
                      </>
                    ) : (
                      <>
                        <MapPin className="h-3.5 w-3.5 text-amber-600" />
                        Retrait sur place
                      </>
                    )}
                  </span>
                </p>
              </div>

              <div className="text-right text-xs">
                <span className="block text-base font-extrabold text-emerald-900">
                  Net : {formatTnd(cmd.montant_net_agriculteur)}
                </span>
                <span className="text-slate-500">
                  Brut : {formatTnd(cmd.sous_total_produits)} · Commission :{' '}
                  {formatTnd(cmd.montant_commission)}
                </span>
              </div>
            </div>

            {/* Items */}
            <div className="mt-4 rounded-2xl bg-white/80 p-3.5 text-xs">
              <ul className="divide-y divide-slate-100">
                {(cmd.lignes || []).map((l) => (
                  <li key={l.id} className="flex justify-between py-1.5">
                    <span className="font-semibold text-slate-800">
                      {l.article?.nom || `Article #${l.article_vendable_id}`} × {l.quantite}
                    </span>
                    <span className="font-bold text-emerald-950">
                      {formatTnd(l.sous_total_ligne)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Status Actions */}
            {!isClosed && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-500">Changer le statut :</span>
                {NEXT_STATUS_OPTIONS.filter((opt) =>
                  Array.isArray(cmd.statuts_suivants)
                    ? cmd.statuts_suivants.includes(opt.value)
                    : opt.value !== cmd.statut,
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={updatingId === cmd.id}
                    onClick={() => handleStatusChange(cmd.id, opt.value)}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                      opt.value === 'ANNULEE'
                        ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-900 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
