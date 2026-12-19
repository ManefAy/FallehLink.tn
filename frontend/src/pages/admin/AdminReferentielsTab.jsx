import { useCallback, useEffect, useState } from 'react';
import { Loader2, MapPin, Plus, Tag, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { formatTnd, GOUVERNORATS_TUNISIE } from '../../lib/constants';
import { useToast } from '../../context/ToastContext';

export function AdminReferentielsTab() {
  const { notify } = useToast();
  const [categories, setCategories] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);

  const [catForm, setCatForm] = useState({ nom: '', description: '' });
  const [zoneForm, setZoneForm] = useState({
    nom_zone: '',
    gouvernorat: 'Sfax',
    frais_client: '5.00',
    cout_estime: '4.00',
    delai_estime_jours: '1',
    est_active: true,
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, zoneRes] = await Promise.all([
        api.catalogue.categories(),
        api.admin.zones(),
      ]);
      setCategories(catRes?.data || []);
      setZones(zoneRes?.data || []);
    } catch (err) {
      notify(err?.message || 'Erreur de chargement des référentiels.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleAddCategory(e) {
    e.preventDefault();
    try {
      await api.admin.createCategory({
        nom: catForm.nom.trim(),
        description: catForm.description.trim() || null,
      });
      notify('Catégorie créée !', 'success');
      setCatForm({ nom: '', description: '' });
      loadAll();
    } catch (err) {
      notify(err?.message || 'Erreur lors de la création.', 'error');
    }
  }

  async function handleDeleteCategory(id) {
    try {
      await api.admin.deleteCategory(id);
      notify('Catégorie supprimée.', 'info');
      loadAll();
    } catch (err) {
      notify(err?.message || 'Suppression impossible.', 'error');
    }
  }

  async function handleAddZone(e) {
    e.preventDefault();
    try {
      await api.admin.createZone({
        nom_zone: zoneForm.nom_zone.trim(),
        gouvernorat: zoneForm.gouvernorat,
        frais_client: Number(zoneForm.frais_client),
        cout_estime: Number(zoneForm.cout_estime),
        delai_estime_jours: Number(zoneForm.delai_estime_jours),
        est_active: zoneForm.est_active,
      });
      notify('Zone de livraison ajoutée !', 'success');
      setZoneForm((z) => ({ ...z, nom_zone: '' }));
      loadAll();
    } catch (err) {
      notify(err?.message || 'Erreur lors de la création de la zone.', 'error');
    }
  }

  async function handleToggleZone(zone) {
    try {
      await api.admin.updateZone(zone.id, { est_active: !zone.est_active });
      notify('Statut de la zone mis à jour.', 'info');
      loadAll();
    } catch (err) {
      notify(err?.message || 'Mise à jour impossible.', 'error');
    }
  }

  async function handleDeleteZone(id) {
    try {
      await api.admin.deleteZone(id);
      notify('Zone supprimée.', 'info');
      loadAll();
    } catch (err) {
      notify(err?.message || 'Suppression impossible (zone peut-être utilisée par une commande).', 'error');
    }
  }

  const inputClass =
    'w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-emerald-600';

  if (loading) {
    return (
      <div className="glass-panel flex items-center justify-center gap-2 rounded-3xl p-10 text-sm font-semibold text-emerald-900">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
        Chargement des catégories et zones...
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Categories */}
      <div className="glass-panel rounded-3xl p-6 space-y-5 lg:col-span-5">
        <div className="flex items-center gap-2">
          <Tag className="h-5 w-5 text-emerald-700" />
          <h2 className="font-display text-xl font-bold text-emerald-950">
            Catégories ({categories.length})
          </h2>
        </div>

        <form onSubmit={handleAddCategory} className="space-y-2.5 rounded-2xl bg-emerald-50/60 p-4">
          <input
            type="text"
            required
            value={catForm.nom}
            onChange={(e) => setCatForm((c) => ({ ...c, nom: e.target.value }))}
            placeholder="Nom de catégorie (ex : Dattes & Miel)"
            className={inputClass}
          />
          <input
            type="text"
            value={catForm.description}
            onChange={(e) => setCatForm((c) => ({ ...c, description: e.target.value }))}
            placeholder="Courte description (optionnel)"
            className={inputClass}
          />
          <button
            type="submit"
            className="bg-fellah-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Ajouter la catégorie
          </button>
        </form>

        <ul className="space-y-2">
          {categories.map((cat) => (
            <li
              key={cat.id}
              className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-900/10 bg-white/85 px-4 py-3 text-xs"
            >
              <div>
                <p className="font-bold text-slate-900">{cat.nom}</p>
                {cat.description && <p className="text-slate-500">{cat.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => handleDeleteCategory(cat.id)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                aria-label="Supprimer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Delivery Zones */}
      <div className="glass-panel rounded-3xl p-6 space-y-5 lg:col-span-7">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-amber-600" />
          <h2 className="font-display text-xl font-bold text-emerald-950">
            Zones de Livraison ({zones.length})
          </h2>
        </div>

        <form onSubmit={handleAddZone} className="grid gap-2.5 rounded-2xl bg-amber-50/50 p-4 sm:grid-cols-2">
          <input
            type="text"
            required
            value={zoneForm.nom_zone}
            onChange={(e) => setZoneForm((z) => ({ ...z, nom_zone: e.target.value }))}
            placeholder="Nom de zone (ex : Grand Sousse)"
            className={inputClass}
          />
          <select
            value={zoneForm.gouvernorat}
            onChange={(e) => setZoneForm((z) => ({ ...z, gouvernorat: e.target.value }))}
            className={inputClass}
          >
            {GOUVERNORATS_TUNISIE.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="0.5"
            min="0"
            required
            value={zoneForm.frais_client}
            onChange={(e) => setZoneForm((z) => ({ ...z, frais_client: e.target.value }))}
            placeholder="Frais client (TND)"
            className={inputClass}
          />
          <input
            type="number"
            step="0.5"
            min="0"
            required
            value={zoneForm.cout_estime}
            onChange={(e) => setZoneForm((z) => ({ ...z, cout_estime: e.target.value }))}
            placeholder="Coût estimé plateforme (TND)"
            className={inputClass}
          />
          <input
            type="number"
            min="1"
            required
            value={zoneForm.delai_estime_jours}
            onChange={(e) => setZoneForm((z) => ({ ...z, delai_estime_jours: e.target.value }))}
            placeholder="Délai estimé (jours)"
            className={inputClass}
          />
          <button
            type="submit"
            className="bg-fellah-gradient inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Ajouter la zone
          </button>
        </form>

        <div className="space-y-2.5">
          {zones.map((z) => (
            <div
              key={z.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-900/10 bg-white/85 px-4 py-3 text-xs"
            >
              <div>
                <p className="font-bold text-slate-900">
                  {z.nom_zone}{' '}
                  <span className="font-normal text-slate-500">({z.gouvernorat})</span>
                </p>
                <p className="text-slate-600">
                  Client : <strong>{formatTnd(z.frais_client)}</strong> · Coût estimé :{' '}
                  {formatTnd(z.cout_estime)} · Délai : {z.delai_estime_jours} j
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleZone(z)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    z.est_active
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {z.est_active ? 'Active' : 'Inactive'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteZone(z.id)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Supprimer la zone"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
