import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound, Loader2, Mail } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';

const INPUT =
  'w-full rounded-2xl border border-emerald-900/15 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20';

function Carte({ titre, sousTitre, children }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="glass-panel rounded-[2rem] p-8">
        <h1 className="font-display text-2xl font-bold text-emerald-950">{titre}</h1>
        <p className="mt-1 text-sm text-slate-500">{sousTitre}</p>
        <div className="mt-6">{children}</div>
        <p className="mt-6 text-center text-xs text-slate-500">
          <Link to="/connexion" className="font-bold text-emerald-800 hover:underline">
            Retour à la connexion
          </Link>
        </p>
      </div>
    </div>
  );
}

export function MotDePasseOubliePage() {
  const { notify } = useToast();
  const [email, setEmail] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  async function soumettre(e) {
    e.preventDefault();
    setEnvoi(true);
    try {
      await api.auth.motDePasseOublie(email.trim());
      setEnvoye(true);
    } catch (err) {
      notify(err?.message || "Impossible d'envoyer le lien.", 'error');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Carte titre="Mot de passe oublié" sousTitre="Recevez un lien pour choisir un nouveau mot de passe.">
      {envoye ? (
        <div className="rounded-2xl bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
          Si un compte existe pour cette adresse, un lien de réinitialisation vient d&apos;être envoyé.
        </div>
      ) : (
        <form onSubmit={soumettre} className="space-y-4">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@fellahlink.tn"
              className={INPUT}
            />
          </div>
          <button
            type="submit"
            disabled={envoi}
            className="bg-fellah-gradient inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold text-white"
          >
            {envoi && <Loader2 className="h-4 w-4 animate-spin" />}
            Envoyer le lien
          </button>
        </form>
      )}
    </Carte>
  );
}

export function ReinitialiserMotDePassePage() {
  const { notify } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [envoi, setEnvoi] = useState(false);

  async function soumettre(e) {
    e.preventDefault();
    setEnvoi(true);
    try {
      await api.auth.reinitialiserMotDePasse({
        token: params.get('token'),
        email: params.get('email'),
        password,
        password_confirmation: confirmation,
      });
      notify('Mot de passe réinitialisé. Vous pouvez vous connecter.', 'success');
      navigate('/connexion');
    } catch (err) {
      notify(err?.message || 'Lien invalide ou expiré.', 'error');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Carte titre="Nouveau mot de passe" sousTitre={params.get('email') || ''}>
      <form onSubmit={soumettre} className="space-y-4">
        {[
          { valeur: password, set: setPassword, label: 'Nouveau mot de passe (8 caractères minimum)' },
          { valeur: confirmation, set: setConfirmation, label: 'Confirmation' },
        ].map((champ) => (
          <div key={champ.label} className="relative">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              required
              minLength={8}
              value={champ.valeur}
              onChange={(e) => champ.set(e.target.value)}
              placeholder={champ.label}
              autoComplete="new-password"
              className={INPUT}
            />
          </div>
        ))}
        <button
          type="submit"
          disabled={envoi}
          className="bg-fellah-gradient inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold text-white"
        >
          {envoi && <Loader2 className="h-4 w-4 animate-spin" />}
          Enregistrer
        </button>
      </form>
    </Carte>
  );
}
