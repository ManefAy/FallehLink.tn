import { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  MapPin,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { api, getStoredToken } from '../../lib/api';
import { VERIFICATION_BADGES } from '../../lib/constants';
import { useToast } from '../../context/ToastContext';

export function AdminVerificationsTab({ onChanged }) {
  const { notify } = useToast();
  const [statutFilter, setStatutFilter] = useState('EN_ATTENTE');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [refusingId, setRefusingId] = useState(null);
  const [motifRefus, setMotifRefus] = useState('');
  const [deleteCopy, setDeleteCopy] = useState(true);

  const loadDocs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.admin.verifications({
        statut: statutFilter || undefined,
        per_page: 30,
      });
      setDocuments(res?.data || []);
    } catch (err) {
      notify(err?.message || 'Impossible de charger les demandes de vérification.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statutFilter, notify]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  async function handleDownload(docId) {
    try {
      const token = getStoredToken();
      const response = await fetch(api.admin.verificationFileUrl(docId), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error('Fichier introuvable ou déjà supprimé.');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => URL.revokeObjectURL(url), 15000);
    } catch (err) {
      notify(err?.message || 'Impossible de télécharger le justificatif.', 'error');
    }
  }

  async function handleApprove(doc) {
    setProcessingId(doc.id);
    try {
      await api.admin.decideVerification(doc.id, {
        statut: 'VERIFIE',
        supprimer_fichier: deleteCopy,
      });
      notify('Agriculteur vérifié ! Le badge « Producteur vérifié » est activé.', 'success');
      loadDocs();
      onChanged?.();
    } catch (err) {
      notify(err?.message || 'Erreur lors de la validation.', 'error');
    } finally {
      setProcessingId(null);
    }
  }

  async function handleRefuse(doc) {
    if (!motifRefus.trim()) {
      notify('Veuillez saisir un motif de refus obligatoire.', 'warning');
      return;
    }
    setProcessingId(doc.id);
    try {
      await api.admin.decideVerification(doc.id, {
        statut: 'REFUSE',
        motif_refus: motifRefus.trim(),
        supprimer_fichier: deleteCopy,
      });
      notify('Demande refusée et motif enregistré.', 'info');
      setRefusingId(null);
      setMotifRefus('');
      loadDocs();
      onChanged?.();
    } catch (err) {
      notify(err?.message || 'Erreur lors du refus.', 'error');
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { value: 'EN_ATTENTE', label: 'En attente' },
            { value: 'VERIFIE', label: 'Vérifiés' },
            { value: 'REFUSE', label: 'Refusés' },
            { value: '', label: 'Tous' },
          ].map((pill) => (
            <button
              key={pill.label}
              type="button"
              onClick={() => setStatutFilter(pill.value)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                statutFilter === pill.value
                  ? 'bg-emerald-900 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-emerald-50'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-3.5 py-1.5 text-xs font-semibold text-emerald-900">
          <input
            type="checkbox"
            checked={deleteCopy}
            onChange={(e) => setDeleteCopy(e.target.checked)}
            className="h-4 w-4 rounded accent-emerald-700"
          />
          Supprimer la copie physique après décision (confidentialité)
        </label>
      </div>

      {loading ? (
        <div className="glass-panel flex items-center justify-center gap-2 rounded-3xl p-10 text-sm font-semibold text-emerald-900">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          Chargement des dossiers...
        </div>
      ) : documents.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-emerald-600" />
          <p className="mt-3 text-base font-bold text-slate-900">
            Aucun dossier de vérification dans cette catégorie
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {documents.map((doc) => {
            const farmer = doc.agriculteur;
            const profil = farmer?.profil_agriculteur;
            const badge = VERIFICATION_BADGES[doc.statut] || VERIFICATION_BADGES.EN_ATTENTE;
            const busy = processingId === doc.id;

            return (
              <div key={doc.id} className="glass-panel rounded-3xl p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-emerald-950">
                        {profil?.nom_exploitation || farmer?.nom_complet || `Agriculteur #${doc.agriculteur_id}`}
                      </h3>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      <strong>{farmer?.nom_complet}</strong> · {farmer?.email}
                      {farmer?.telephone ? ` · ${farmer.telephone}` : ''}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-amber-600" />
                      {[profil?.adresse_exploitation, profil?.delegation, profil?.gouvernorat || farmer?.gouvernorat]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                      <FileText className="h-3.5 w-3.5 text-emerald-700" />
                      {doc.type_document}
                    </span>

                    {doc.fichier_disponible ? (
                      <button
                        type="button"
                        onClick={() => handleDownload(doc.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-900/15 bg-white px-3.5 py-1.5 text-xs font-bold text-emerald-950 hover:bg-emerald-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Consulter le fichier
                      </button>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[11px] text-slate-500">
                        Copie purgée
                      </span>
                    )}
                  </div>
                </div>

                {doc.motif_refus && (
                  <p className="mt-3 rounded-2xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800">
                    Motif du refus : {doc.motif_refus}
                  </p>
                )}

                {doc.statut === 'EN_ATTENTE' && (
                  <div className="mt-4 border-t border-emerald-950/10 pt-4">
                    {refusingId === doc.id ? (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={motifRefus}
                          onChange={(e) => setMotifRefus(e.target.value)}
                          placeholder="Motif obligatoire du refus (ex : document illisible ou incomplet)..."
                          className="w-full rounded-xl border border-rose-300 bg-white px-3.5 py-2 text-xs outline-none focus:border-rose-500"
                        />
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleRefuse(doc)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white"
                          >
                            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <XCircle className="h-3.5 w-3.5" />}
                            Confirmer le refus
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRefusingId(null);
                              setMotifRefus('');
                            }}
                            className="rounded-full px-4 py-2 text-xs font-semibold text-slate-600"
                          >
                            Annuler
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleApprove(doc)}
                          className="bg-fellah-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-white shadow-sm"
                        >
                          {busy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <BadgeCheck className="h-4 w-4" />
                          )}
                          Valider & activer le badge
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setRefusingId(doc.id);
                            setMotifRefus('');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="h-4 w-4" />
                          Refuser avec motif
                        </button>
                      </div>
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
