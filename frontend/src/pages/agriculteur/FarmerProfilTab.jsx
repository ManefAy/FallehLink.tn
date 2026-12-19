import { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  FileText,
  Loader2,
  ShieldCheck,
  UploadCloud,
  XCircle,
} from 'lucide-react';
import { api } from '../../lib/api';
import { GOUVERNORATS_TUNISIE, VERIFICATION_BADGES } from '../../lib/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const DOC_TYPES = [
  'CIN (Carte d’Identité Nationale)',
  'Attestation d’exploitation agricole',
  'Carte professionnelle agriculteur',
  'Registre / Justificatif foncier',
];

export function FarmerProfilTab({ profil, onProfilUpdated }) {
  const { refreshUser } = useAuth();
  const { notify } = useToast();

  const [form, setForm] = useState({
    nom_exploitation: profil?.nom_exploitation || '',
    gouvernorat: profil?.gouvernorat || 'Sfax',
    delegation: profil?.delegation || '',
    adresse_exploitation: profil?.adresse_exploitation || '',
    description: profil?.description || '',
  });
  const [savingProfil, setSavingProfil] = useState(false);

  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [docType, setDocType] = useState(DOC_TYPES[0]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (profil) {
      setForm({
        nom_exploitation: profil.nom_exploitation || '',
        gouvernorat: profil.gouvernorat || 'Sfax',
        delegation: profil.delegation || '',
        adresse_exploitation: profil.adresse_exploitation || '',
        description: profil.description || '',
      });
    }
  }, [profil]);

  const loadDocs = useCallback(async () => {
    setLoadingDocs(true);
    try {
      const res = await api.agriculteur.documents();
      setDocuments(res?.data || []);
    } catch {
      setDocuments([]);
    } finally {
      setLoadingDocs(false);
    }
  }, []);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  async function handleSaveProfil(e) {
    e.preventDefault();
    setSavingProfil(true);
    try {
      await api.agriculteur.updateProfil(form);
      await refreshUser();
      onProfilUpdated?.();
      notify('Profil exploitation mis à jour.', 'success');
    } catch (err) {
      notify(err?.message || 'Erreur lors de la mise à jour.', 'error');
    } finally {
      setSavingProfil(false);
    }
  }

  async function handleUploadDoc(e) {
    e.preventDefault();
    if (!file) {
      notify('Veuillez choisir un fichier PDF, JPG ou PNG.', 'warning');
      return;
    }

    const fd = new FormData();
    fd.append('type_document', docType);
    fd.append('fichier', file);

    setUploading(true);
    try {
      await api.agriculteur.uploadDocument(fd);
      notify('Justificatif envoyé à l’administrateur pour contrôle !', 'success');
      setFile(null);
      loadDocs();
    } catch (err) {
      notify(err?.message || "Erreur lors de l'envoi du justificatif.", 'error');
    } finally {
      setUploading(false);
    }
  }

  const inputClass =
    'mt-1 w-full rounded-xl border border-emerald-900/15 bg-white px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-emerald-600';

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Farm Profile */}
      <form onSubmit={handleSaveProfil} className="glass-panel rounded-3xl p-6 space-y-4 lg:col-span-6">
        <h2 className="font-display text-xl font-bold text-emerald-950">
          Informations de l&apos;Exploitation
        </h2>

        <div>
          <label className="block text-xs font-bold text-slate-700">Nom de l&apos;exploitation</label>
          <input
            type="text"
            required
            value={form.nom_exploitation}
            onChange={(e) => setForm((f) => ({ ...f, nom_exploitation: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700">Gouvernorat</label>
            <select
              value={form.gouvernorat}
              onChange={(e) => setForm((f) => ({ ...f, gouvernorat: e.target.value }))}
              className={inputClass}
            >
              {GOUVERNORATS_TUNISIE.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Délégation</label>
            <input
              type="text"
              required
              value={form.delegation}
              onChange={(e) => setForm((f) => ({ ...f, delegation: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">Adresse complète</label>
          <input
            type="text"
            required
            value={form.adresse_exploitation}
            onChange={(e) => setForm((f) => ({ ...f, adresse_exploitation: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">Présentation</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={savingProfil}
          className="bg-fellah-gradient inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold text-white shadow-md"
        >
          {savingProfil ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
          Enregistrer les modifications
        </button>
      </form>

      {/* Right: Verification Docs */}
      <div className="space-y-5 lg:col-span-6">
        <form onSubmit={handleUploadDoc} className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-emerald-950">
              Vérification d&apos;Identité
            </h2>
            {profil?.badge_verifie && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                <BadgeCheck className="h-3.5 w-3.5" /> Vérifié
              </span>
            )}
          </div>

          <p className="text-xs leading-relaxed text-slate-600">
            Vos justificatifs sont stockés de façon privée et automatiquement supprimés du serveur
            dès que l&apos;administrateur valide ou refuse votre dossier.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700">Type de document</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className={inputClass}
            >
              {DOC_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 p-5 text-center transition hover:bg-emerald-50">
            <UploadCloud className="h-7 w-7 text-emerald-600" />
            <span className="mt-1.5 text-xs font-bold text-emerald-950">
              {file ? file.name : 'Sélectionner un justificatif (PDF, JPG, PNG · max 5 Mo)'}
            </span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          <button
            type="submit"
            disabled={uploading || !file}
            className="bg-fellah-gradient inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold text-white shadow-md disabled:opacity-50"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            Soumettre le justificatif
          </button>
        </form>

        {/* Submitted docs history */}
        <div className="glass-panel rounded-3xl p-5">
          <h3 className="font-sans text-xs font-extrabold tracking-wider text-slate-500 uppercase">
            Dossiers soumis ({documents.length})
          </h3>
          {loadingDocs ? (
            <div className="py-6 text-center text-xs text-slate-500">Chargement...</div>
          ) : documents.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">Aucun document soumis pour l&apos;instant.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {documents.map((doc) => {
                const badge = VERIFICATION_BADGES[doc.statut] || VERIFICATION_BADGES.EN_ATTENTE;
                return (
                  <li
                    key={doc.id}
                    className="rounded-2xl border border-emerald-900/10 bg-white/80 p-3.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
                        <FileText className="h-3.5 w-3.5 text-emerald-700" />
                        {doc.type_document}
                      </span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>
                    {doc.motif_refus && (
                      <p className="mt-1.5 flex items-center gap-1 text-rose-700 font-semibold">
                        <XCircle className="h-3.5 w-3.5 shrink-0" />
                        Motif : {doc.motif_refus}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-slate-500">
                      Soumis le{' '}
                      {doc.date_soumission
                        ? new Date(doc.date_soumission).toLocaleDateString('fr-TN')
                        : '—'}
                      {!doc.fichier_disponible && doc.statut !== 'EN_ATTENTE'
                        ? ' · Copie supprimée après décision (confidentialité)'
                        : ''}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
