import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  FileImage,
  HelpCircle,
  Loader2,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

const DIAG_STATUS = {
  TERMINE: {
    label: 'Diagnostic fiable',
    icon: CheckCircle2,
    className: 'bg-emerald-100 text-emerald-900',
  },
  INCERTAIN: {
    label: 'Confiance faible (< 70 %)',
    icon: HelpCircle,
    className: 'bg-amber-100 text-amber-900',
  },
  INDISPONIBLE: {
    label: 'Mode dégradé (IA hors ligne)',
    icon: AlertTriangle,
    className: 'bg-slate-200 text-slate-800',
  },
};

export function FarmerDiagnosticTab() {
  const { notify } = useToast();
  const [diagnostics, setDiagnostics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [photo, setPhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [nomCulture, setNomCulture] = useState('');
  const [message, setMessage] = useState('');

  async function loadHistory() {
    setLoading(true);
    try {
      const res = await api.agriculteur.diagnostics();
      setDiagnostics(res?.data || []);
    } catch {
      setDiagnostics([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhoto(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!photo) {
      notify('Veuillez sélectionner une photo de feuille.', 'warning');
      return;
    }

    const fd = new FormData();
    fd.append('photo', photo);
    fd.append('nom_culture', nomCulture.trim());
    if (message.trim()) {
      fd.append('message_agriculteur', message.trim());
    }

    setSubmitting(true);
    try {
      const res = await api.agriculteur.demanderDiagnostic(fd);
      const item = res?.diagnostic || res?.data;
      if (item) {
        setDiagnostics((prev) => [item, ...prev]);
      }
      notify('Analyse enregistrée !', 'success');
      setPhoto(null);
      setPreviewUrl('');
      setNomCulture('');
      setMessage('');
    } catch (err) {
      notify(err?.message || "Erreur lors de l'envoi de la photo.", 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Upload Form */}
      <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 space-y-4 lg:col-span-5">
        <div className="flex items-center gap-3">
          <div className="bg-fellah-gradient flex h-11 w-11 items-center justify-center rounded-2xl text-white">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
              <Sparkles className="h-3 w-3" /> Service IA FastAPI
            </span>
            <h2 className="font-display text-xl font-bold text-emerald-950">
              Diagnostic Foliaire IA
            </h2>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-600">
          Téléversez une photo nette d&apos;une feuille atteinte (olivier, tomate, agrume...). En
          cas d&apos;indisponibilité du service FastAPI, votre demande est sauvegardée en mode
          dégradé sans bloquer la plateforme.
        </p>

        {/* Dropzone */}
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 p-5 text-center transition hover:bg-emerald-50">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Aperçu de la feuille"
              className="max-h-44 rounded-xl object-contain"
            />
          ) : (
            <>
              <UploadCloud className="h-8 w-8 text-emerald-600" />
              <span className="mt-2 text-xs font-bold text-emerald-950">
                Cliquez pour choisir une photo (JPG, PNG, WEBP · max 5 Mo)
              </span>
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <div>
          <label className="block text-xs font-bold text-slate-700">Type de culture *</label>
          <input
            type="text"
            required
            value={nomCulture}
            onChange={(e) => setNomCulture(e.target.value)}
            placeholder="Ex : Tomate, Olivier, Oranger..."
            className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-emerald-600"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">
            Symptômes observés (optionnel)
          </label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ex : Taches brunes sur les feuilles depuis 3 jours..."
            className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-white px-3.5 py-2.5 text-xs outline-none focus:border-emerald-600"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !photo}
          className="bg-fellah-gradient inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileImage className="h-4 w-4" />
          )}
          Lancer l&apos;analyse IA
        </button>
      </form>

      {/* Right: Diagnostics History */}
      <div className="space-y-4 lg:col-span-7">
        <h3 className="font-display text-xl font-bold text-emerald-950">
          Historique des diagnostics ({diagnostics.length})
        </h3>

        {loading ? (
          <div className="glass-panel flex items-center justify-center gap-2 rounded-3xl p-10 text-sm font-semibold text-emerald-900">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
            Chargement des diagnostics...
          </div>
        ) : diagnostics.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-xs text-slate-600">
            Aucun diagnostic effectué pour le moment.
          </div>
        ) : (
          diagnostics.map((d) => {
            const st = DIAG_STATUS[d.statut] || DIAG_STATUS.INDISPONIBLE;
            const StIcon = st.icon;
            const confidencePct =
              d.indice_confiance !== null && d.indice_confiance !== undefined
                ? Math.round(Number(d.indice_confiance) * 100)
                : null;

            return (
              <div key={d.id} className="glass-panel rounded-3xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-base font-bold text-slate-900">
                      {d.nom_culture}
                      {d.maladie_detectee ? ` — ${d.maladie_detectee}` : ''}
                    </h4>
                    <span className="text-[11px] text-slate-500">
                      {d.date_analyse
                        ? new Date(d.date_analyse).toLocaleString('fr-TN')
                        : ''}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${st.className}`}
                  >
                    <StIcon className="h-3.5 w-3.5" />
                    {st.label}
                  </span>
                </div>

                {confidencePct !== null && (
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-bold text-slate-600">
                      <span>Indice de confiance</span>
                      <span>{confidencePct} %</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        style={{ width: `${confidencePct}%` }}
                        className={`h-full rounded-full ${
                          confidencePct >= 70 ? 'bg-emerald-600' : 'bg-amber-500'
                        }`}
                      />
                    </div>
                  </div>
                )}

                {d.message_agriculteur && (
                  <p className="mt-3 text-xs italic text-slate-500">
                    Votre note : « {d.message_agriculteur} »
                  </p>
                )}

                {d.recommandations && (
                  <div className="mt-3 rounded-2xl bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-emerald-950">
                    <strong className="block text-[11px] uppercase tracking-wider text-emerald-800">
                      Recommandations
                    </strong>
                    <p className="mt-1 whitespace-pre-line">{d.recommandations}</p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
