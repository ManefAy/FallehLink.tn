import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Loader2,
  Plus,
  Sprout,
  TrendingDown,
} from 'lucide-react';
import { api } from '../../lib/api';
import { TYPE_ARTICLE } from '../../lib/constants';
import { useToast } from '../../context/ToastContext';

export function FarmerRecoltesTab() {
  const { notify } = useToast();
  const [recoltes, setRecoltes] = useState([]);
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [invenduId, setInvenduId] = useState(null);
  const [invenduQty, setInvenduQty] = useState('');

  const [form, setForm] = useState({
    produit_id: '',
    date_recolte: new Date().toISOString().slice(0, 10),
    date_peremption: '',
    quantite_recoltee: '',
    unite: 'kg',
    notes: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, artRes] = await Promise.all([
        api.agriculteur.recoltes(),
        api.agriculteur.articles(),
      ]);
      setRecoltes(recRes?.data || []);
      const onlyProducts = (artRes?.data || []).filter(
        (a) => a.type === TYPE_ARTICLE.PRODUIT
      );
      setProduits(onlyProducts);
      if (onlyProducts.length > 0 && !form.produit_id) {
        setForm((f) => ({
          ...f,
          produit_id: String(onlyProducts[0].id),
          unite: onlyProducts[0].unite || 'kg',
        }));
      }
    } catch (err) {
      notify(err?.message || 'Impossible de charger les récoltes.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.agriculteur.createRecolte({
        produit_id: Number(form.produit_id),
        date_recolte: form.date_recolte,
        date_peremption: form.date_peremption || null,
        quantite_recoltee: Number(form.quantite_recoltee),
        unite: form.unite,
        notes: form.notes.trim() || null,
      });
      notify('Récolte enregistrée !', 'success');
      setShowForm(false);
      setForm((f) => ({ ...f, quantite_recoltee: '', date_peremption: '', notes: '' }));
      loadData();
    } catch (err) {
      notify(err?.message || "Erreur lors de l'enregistrement.", 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeclarerInvendu(recolteId) {
    const qty = Number(invenduQty);
    if (!qty || qty <= 0) return;
    try {
      await api.agriculteur.declarerInvendu(recolteId, { quantite: qty });
      notify('Quantité invendue déclarée.', 'info');
      setInvenduId(null);
      setInvenduQty('');
      loadData();
    } catch (err) {
      notify(err?.message || 'Erreur lors de la déclaration.', 'error');
    }
  }

  const inputClass =
    'mt-1 w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-emerald-600';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-emerald-950">Suivi des Récoltes & Invendus</h2>
          <p className="text-xs text-slate-600">
            Enregistrez chaque lot récolté, surveillez les quantités restantes et suivez les
            invendus (ODD 12).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          disabled={produits.length === 0}
          className="bg-fellah-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-white shadow-md disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Nouvelle récolte
        </button>
      </div>

      {produits.length === 0 && !loading && (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          Publiez d&apos;abord un produit dans l&apos;onglet « Produits & Paniers » pour lui
          associer des récoltes.
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-slate-700">Produit lié *</label>
              <select
                required
                value={form.produit_id}
                onChange={(e) => {
                  const chosen = produits.find((p) => String(p.id) === e.target.value);
                  setForm((f) => ({
                    ...f,
                    produit_id: e.target.value,
                    unite: chosen?.unite || f.unite,
                  }));
                }}
                className={inputClass}
              >
                {produits.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nom} ({p.unite})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Date de récolte *</label>
              <input
                type="date"
                required
                value={form.date_recolte}
                onChange={(e) => setForm((f) => ({ ...f, date_recolte: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Date péremption</label>
              <input
                type="date"
                value={form.date_peremption}
                onChange={(e) => setForm((f) => ({ ...f, date_peremption: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Quantité récoltée *</label>
              <input
                type="number"
                step="0.5"
                min="0.1"
                required
                value={form.quantite_recoltee}
                onChange={(e) => setForm((f) => ({ ...f, quantite_recoltee: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Unité *</label>
              <input
                type="text"
                required
                value={form.unite}
                onChange={(e) => setForm((f) => ({ ...f, unite: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Notes</label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Ex : Lot du matin, parcelle Nord"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-fellah-gradient rounded-full px-6 py-2 text-xs font-bold text-white"
            >
              {submitting ? 'Enregistrement...' : 'Enregistrer la récolte'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="glass-panel flex items-center justify-center gap-2 rounded-3xl p-10 text-sm font-semibold text-emerald-900">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          Chargement des récoltes...
        </div>
      ) : recoltes.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center">
          <Sprout className="mx-auto h-10 w-10 text-emerald-600" />
          <p className="mt-3 text-base font-bold text-slate-900">Aucune récolte enregistrée</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {recoltes.map((rec) => {
            const pctRestant =
              rec.quantite_recoltee > 0
                ? Math.round((rec.quantite_restante / rec.quantite_recoltee) * 100)
                : 0;

            return (
              <div key={rec.id} className="glass-panel rounded-3xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-emerald-950">
                      {rec.produit?.nom || `Produit #${rec.produit_id}`}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      Récolte : {rec.date_recolte}
                      {rec.date_peremption ? ` · Péremption : ${rec.date_peremption}` : ''}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                    {pctRestant} % restant
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-2xl bg-white/90 p-2.5">
                    <span className="block text-[10px] text-slate-500">Récoltée</span>
                    <strong className="text-slate-900">
                      {rec.quantite_recoltee} {rec.unite}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-emerald-50 p-2.5">
                    <span className="block text-[10px] text-emerald-700">Restante</span>
                    <strong className="text-emerald-950">
                      {rec.quantite_restante} {rec.unite}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-amber-50 p-2.5">
                    <span className="block text-[10px] text-amber-700">Invendue</span>
                    <strong className="text-amber-950">
                      {rec.quantite_invendue} {rec.unite}
                    </strong>
                  </div>
                </div>

                {rec.notes && (
                  <p className="mt-3 text-xs italic text-slate-600">Note : {rec.notes}</p>
                )}

                {rec.quantite_restante > 0 && (
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    {invenduId === rec.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0.1"
                          max={rec.quantite_restante}
                          step="0.5"
                          value={invenduQty}
                          onChange={(e) => setInvenduQty(e.target.value)}
                          placeholder={`Qté (${rec.unite})`}
                          className="w-28 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleDeclarerInvendu(rec.id)}
                          className="rounded-full bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white"
                        >
                          Confirmer
                        </button>
                        <button
                          type="button"
                          onClick={() => setInvenduId(null)}
                          className="text-xs font-semibold text-slate-500"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setInvenduId(rec.id);
                          setInvenduQty('');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-600"
                      >
                        <TrendingDown className="h-3.5 w-3.5" />
                        Déclarer une quantité invendue
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
