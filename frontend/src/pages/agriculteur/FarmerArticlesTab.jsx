import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Package,
  Plus,
  Power,
  Sprout,
  Trash2,
} from 'lucide-react';
import { api } from '../../lib/api';
import {
  formatTnd,
  GOUVERNORATS_TUNISIE,
  resolveArticleImage,
  TYPE_ARTICLE,
} from '../../lib/constants';
import { useToast } from '../../context/ToastContext';

export function FarmerArticlesTab({ isVerified, defaultRegion = 'Sfax' }) {
  const { notify } = useToast();
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingStockId, setEditingStockId] = useState(null);
  const [stockDraft, setStockDraft] = useState('');

  const [form, setForm] = useState({
    type: TYPE_ARTICLE.PRODUIT,
    categorie_id: '',
    nom: '',
    description: '',
    prix_unitaire: '',
    unite: 'kg',
    stock_disponible: '',
    image_url: '',
    origine_region: defaultRegion,
    est_perissable: true,
    saison: 'Automne',
    date_debut_disponibilite: new Date().toISOString().slice(0, 10),
    date_fin_disponibilite: '',
    produits_inclus: [{ produit_id: '', quantite_incluse: 1 }],
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [artRes, catRes] = await Promise.all([
        api.agriculteur.articles(),
        api.catalogue.categories(),
      ]);
      setArticles(artRes?.data || []);
      const cats = catRes?.data || [];
      setCategories(cats);
      if (cats.length > 0 && !form.categorie_id) {
        setForm((f) => ({ ...f, categorie_id: String(cats[0].id) }));
      }
    } catch (err) {
      notify(err?.message || 'Impossible de charger vos articles.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const ownProducts = articles.filter((a) => a.type === TYPE_ARTICLE.PRODUIT);
  const isBox = form.type === TYPE_ARTICLE.PANIER_SAISONNIER;

  function addBoxProductRow() {
    setForm((f) => ({
      ...f,
      produits_inclus: [...f.produits_inclus, { produit_id: '', quantite_incluse: 1 }],
    }));
  }

  function updateBoxRow(idx, key, value) {
    setForm((f) => {
      const copy = [...f.produits_inclus];
      copy[idx] = { ...copy[idx], [key]: value };
      return { ...f, produits_inclus: copy };
    });
  }

  function removeBoxRow(idx) {
    setForm((f) => ({
      ...f,
      produits_inclus: f.produits_inclus.filter((_, i) => i !== idx),
    }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        type: form.type,
        nom: form.nom.trim(),
        description: form.description.trim() || null,
        prix_unitaire: Number(form.prix_unitaire),
        unite: form.unite.trim(),
        stock_disponible: Number(form.stock_disponible),
        image_url: form.image_url.trim() || null,
        est_actif: true,
      };

      if (isBox) {
        payload.saison = form.saison.trim();
        payload.date_debut_disponibilite = form.date_debut_disponibilite;
        payload.date_fin_disponibilite = form.date_fin_disponibilite;
        payload.produits_inclus = form.produits_inclus
          .filter((r) => r.produit_id)
          .map((r) => ({
            produit_id: Number(r.produit_id),
            quantite_incluse: Number(r.quantite_incluse),
          }));
      } else {
        payload.categorie_id = Number(form.categorie_id);
        payload.origine_region = form.origine_region;
        payload.est_perissable = Boolean(form.est_perissable);
      }

      await api.agriculteur.createArticle(payload);
      notify('Article publié dans le catalogue !', 'success');
      setShowForm(false);
      setForm((f) => ({
        ...f,
        nom: '',
        description: '',
        prix_unitaire: '',
        stock_disponible: '',
        image_url: '',
      }));
      loadData();
    } catch (err) {
      notify(err?.message || "Impossible de publier l'article.", 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveStock(article) {
    try {
      await api.agriculteur.updateArticle(article.id, {
        stock_disponible: Number(stockDraft),
      });
      notify('Stock mis à jour.', 'success');
      setEditingStockId(null);
      loadData();
    } catch (err) {
      notify(err?.message || 'Erreur lors de la mise à jour du stock.', 'error');
    }
  }

  async function handleToggleActive(article) {
    try {
      if (article.est_actif) {
        await api.agriculteur.deleteArticle(article.id);
        notify('Article désactivé.', 'info');
      } else {
        await api.agriculteur.updateArticle(article.id, { est_actif: true });
        notify('Article réactivé.', 'success');
      }
      loadData();
    } catch (err) {
      notify(err?.message || 'Action impossible.', 'error');
    }
  }

  const inputClass =
    'mt-1 w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-emerald-600';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-emerald-950">
            Mes Produits & Paniers Saisonniers
          </h2>
          <p className="text-xs text-slate-600">
            Publiez vos produits individuels ou composez des paniers saisonniers avec vos propres
            récoltes.
          </p>
        </div>

        <button
          type="button"
          disabled={!isVerified}
          onClick={() => setShowForm((v) => !v)}
          className="bg-fellah-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {showForm ? 'Fermer le formulaire' : 'Publier un article'}
        </button>
      </div>

      {!isVerified && (
        <div className="flex items-start gap-3 rounded-3xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            <strong>Publication verrouillée :</strong> votre exploitation doit d&apos;abord obtenir
            le badge <strong>« Producteur vérifié »</strong> avant de pouvoir publier des produits
            ou paniers saisonniers. Rendez-vous dans l&apos;onglet{' '}
            <strong>Profil & Vérification</strong> pour déposer votre justificatif.
          </p>
        </div>
      )}

      {showForm && isVerified && (
        <form onSubmit={handleCreate} className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { value: TYPE_ARTICLE.PRODUIT, label: 'Produit individuel', icon: Sprout },
              {
                value: TYPE_ARTICLE.PANIER_SAISONNIER,
                label: 'Panier saisonnier',
                icon: Package,
              },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = form.type === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      type: opt.value,
                      unite: opt.value === TYPE_ARTICLE.PANIER_SAISONNIER ? 'panier' : 'kg',
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                    active
                      ? 'bg-emerald-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-slate-700">Nom de l&apos;article *</label>
              <input
                type="text"
                required
                value={form.nom}
                onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))}
                placeholder={isBox ? 'Ex : Panier Terroir Cap Bon' : 'Ex : Tomates fraîches'}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Prix unitaire (TND) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.prix_unitaire}
                onChange={(e) => setForm((f) => ({ ...f, prix_unitaire: e.target.value }))}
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
                placeholder="kg, litre, panier..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">Stock disponible *</label>
              <input
                type="number"
                step="0.5"
                min="0"
                required
                value={form.stock_disponible}
                onChange={(e) => setForm((f) => ({ ...f, stock_disponible: e.target.value }))}
                className={inputClass}
              />
            </div>

            {!isBox ? (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Catégorie *</label>
                  <select
                    required
                    value={form.categorie_id}
                    onChange={(e) => setForm((f) => ({ ...f, categorie_id: e.target.value }))}
                    className={inputClass}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nom}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Région d&apos;origine *</label>
                  <select
                    required
                    value={form.origine_region}
                    onChange={(e) => setForm((f) => ({ ...f, origine_region: e.target.value }))}
                    className={inputClass}
                  >
                    {GOUVERNORATS_TUNISIE.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Saison *</label>
                  <select
                    value={form.saison}
                    onChange={(e) => setForm((f) => ({ ...f, saison: e.target.value }))}
                    className={inputClass}
                  >
                    {['Printemps', 'Été', 'Automne', 'Hiver'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Début dispo *</label>
                  <input
                    type="date"
                    required
                    value={form.date_debut_disponibilite}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, date_debut_disponibilite: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Fin dispo *</label>
                  <input
                    type="date"
                    required
                    value={form.date_fin_disponibilite}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, date_fin_disponibilite: e.target.value }))
                    }
                    className={inputClass}
                  />
                </div>
              </>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Qualité, méthode de culture, fraîcheur..."
              className={inputClass}
            />
          </div>

          {!isBox && (
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.est_perissable}
                onChange={(e) => setForm((f) => ({ ...f, est_perissable: e.target.checked }))}
                className="h-4 w-4 rounded accent-emerald-700"
              />
              Produit frais périssable
            </label>
          )}

          {isBox && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-amber-950">
                  Produits inclus dans le panier (vos propres produits uniquement)
                </span>
                <button
                  type="button"
                  onClick={addBoxProductRow}
                  className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-emerald-900 shadow-2xs"
                >
                  + Ajouter un produit
                </button>
              </div>

              {ownProducts.length === 0 ? (
                <p className="text-xs text-amber-900">
                  Publiez d&apos;abord au moins un produit individuel pour pouvoir créer un panier
                  saisonnier.
                </p>
              ) : (
                form.produits_inclus.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-center gap-2">
                    <select
                      required
                      value={row.produit_id}
                      onChange={(e) => updateBoxRow(idx, 'produit_id', e.target.value)}
                      className="col-span-7 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs"
                    >
                      <option value="">Choisir un de vos produits...</option>
                      {ownProducts.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nom} ({p.unite})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="0.1"
                      step="0.5"
                      required
                      value={row.quantite_incluse}
                      onChange={(e) => updateBoxRow(idx, 'quantite_incluse', e.target.value)}
                      placeholder="Qté"
                      className="col-span-3 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={form.produits_inclus.length <= 1}
                      onClick={() => removeBoxRow(idx)}
                      className="col-span-2 flex justify-center rounded-xl p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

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
              disabled={submitting || (isBox && ownProducts.length === 0)}
              className="bg-fellah-gradient inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-bold text-white shadow-md disabled:opacity-50"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Publier
            </button>
          </div>
        </form>
      )}

      {/* List */}
      {loading ? (
        <div className="glass-panel flex items-center justify-center gap-2 rounded-3xl p-10 text-sm font-semibold text-emerald-900">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          Chargement de vos articles...
        </div>
      ) : articles.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center">
          <Sprout className="mx-auto h-10 w-10 text-emerald-600" />
          <p className="mt-3 text-base font-bold text-slate-900">
            Aucun article publié pour le moment
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((art) => (
            <div key={art.id} className="glass-panel flex flex-col overflow-hidden rounded-3xl">
              <div className="relative h-36">
                <img
                  src={resolveArticleImage(art)}
                  alt={art.nom}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white ${
                      art.type === TYPE_ARTICLE.PANIER_SAISONNIER
                        ? 'bg-amber-500'
                        : 'bg-emerald-900'
                    }`}
                  >
                    {art.type === TYPE_ARTICLE.PANIER_SAISONNIER ? 'Panier' : 'Produit'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      art.est_actif
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {art.est_actif ? 'Actif' : 'Désactivé'}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-base font-bold text-slate-900">{art.nom}</h3>
                <p className="mt-0.5 text-sm font-extrabold text-emerald-900">
                  {formatTnd(art.prix_unitaire)}{' '}
                  <span className="text-xs font-normal text-slate-500">/ {art.unite}</span>
                </p>

                <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-emerald-50/70 px-3 py-2 text-xs">
                  <span className="font-semibold text-slate-700">Stock :</span>
                  {editingStockId === art.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={stockDraft}
                        onChange={(e) => setStockDraft(e.target.value)}
                        className="w-16 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveStock(art)}
                        className="rounded-lg bg-emerald-800 px-2 py-1 text-[11px] font-bold text-white"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStockId(art.id);
                        setStockDraft(String(art.stock_disponible));
                      }}
                      className={`font-extrabold underline decoration-dotted ${
                        art.stock_disponible <= 5 ? 'text-rose-700' : 'text-emerald-900'
                      }`}
                    >
                      {art.stock_disponible} {art.unite} (modifier)
                    </button>
                  )}
                </div>

                <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(art)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                      art.est_actif
                        ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    <Power className="h-3.5 w-3.5" />
                    {art.est_actif ? 'Désactiver' : 'Réactiver'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
