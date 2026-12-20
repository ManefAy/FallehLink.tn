import { useCallback, useEffect, useState } from 'react';
import { Ban, Loader2, RotateCcw, Search, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { ROLE_LABELS } from '../../lib/constants';
import { useToast } from '../../context/ToastContext';

const FILTRES_ROLE = [
  { value: '', label: 'Tous' },
  { value: 'agriculteur', label: 'Agriculteurs' },
  { value: 'client', label: 'Clients' },
];

/**
 * Admin account management: suspend (with a reason) or reactivate farmers and clients.
 */
export function AdminUtilisateursTab({ onChanged }) {
  const { notify } = useToast();
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [role, setRole] = useState('agriculteur');
  const [recherche, setRecherche] = useState('');
  const [loading, setLoading] = useState(true);
  const [motifs, setMotifs] = useState({});
  const [enCoursId, setEnCoursId] = useState(null);

  const charger = useCallback(async () => {
    setLoading(true);
    try {
      const params = { per_page: 50 };
      if (role) params.role = role;
      if (recherche.trim()) params.recherche = recherche.trim();
      const res = await api.admin.utilisateurs(params);
      setUtilisateurs((res?.data || []).filter((u) => u.role !== 'administrateur'));
    } catch (err) {
      notify(err?.message || 'Impossible de charger les comptes.', 'error');
    } finally {
      setLoading(false);
    }
  }, [role, recherche, notify]);

  useEffect(() => {
    charger();
  }, [charger]);

  async function changerSuspension(utilisateur, suspendu) {
    const motif = (motifs[utilisateur.id] || '').trim();
    if (suspendu && !motif) {
      notify('Indiquez le motif de la suspension.', 'error');
      return;
    }
    setEnCoursId(utilisateur.id);
    try {
      await api.admin.suspendreUtilisateur(utilisateur.id, { suspendu, motif: suspendu ? motif : null });
      notify(suspendu ? `Compte de ${utilisateur.nom_complet} suspendu.` : `Compte de ${utilisateur.nom_complet} réactivé.`, 'info');
      setMotifs((m) => ({ ...m, [utilisateur.id]: '' }));
      charger();
      onChanged?.();
    } catch (err) {
      notify(err?.message || 'Action refusée.', 'error');
    } finally {
      setEnCoursId(null);
    }
  }

  return (
    <div className="glass-panel rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-emerald-950">
          <Users className="h-5 w-5 text-emerald-700" />
          Comptes utilisateurs
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {FILTRES_ROLE.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setRole(f.value)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${
                role === f.value ? 'bg-emerald-900 text-white' : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              {f.label}
            </button>
          ))}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Nom ou e-mail"
              className="rounded-full border border-emerald-900/15 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-emerald-600"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 p-10 text-sm font-semibold text-emerald-900">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          Chargement des comptes...
        </div>
      ) : utilisateurs.length === 0 ? (
        <p className="mt-6 text-xs text-slate-500">Aucun compte trouvé.</p>
      ) : (
        <ul className="mt-5 space-y-3">
          {utilisateurs.map((u) => (
            <li
              key={u.id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-xs ${
                u.actif ? 'border-emerald-900/10 bg-white/85' : 'border-rose-200 bg-rose-50/70'
              }`}
            >
              <div>
                <p className="font-bold text-slate-900">
                  {u.nom_complet}{' '}
                  <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                    {ROLE_LABELS[u.role] || u.role}
                  </span>
                </p>
                <p className="mt-0.5 text-slate-500">
                  {u.email}
                  {u.profil_agriculteur?.nom_exploitation ? ` · ${u.profil_agriculteur.nom_exploitation}` : ''}
                  {u.gouvernorat ? ` · ${u.gouvernorat}` : ''}
                </p>
                {!u.actif && (
                  <p className="mt-1 font-semibold text-rose-700">Suspendu : {u.motif_suspension || 'sans motif'}</p>
                )}
              </div>

              {u.actif ? (
                <div className="flex items-center gap-2">
                  <input
                    value={motifs[u.id] || ''}
                    onChange={(e) => setMotifs((m) => ({ ...m, [u.id]: e.target.value }))}
                    placeholder="Motif de suspension"
                    className="w-52 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-rose-400"
                  />
                  <button
                    type="button"
                    disabled={enCoursId === u.id}
                    onClick={() => changerSuspension(u, true)}
                    className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-rose-700"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    Suspendre
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={enCoursId === u.id}
                  onClick={() => changerSuspension(u, false)}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-900 px-3 py-1.5 text-[11px] font-bold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Réactiver
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
