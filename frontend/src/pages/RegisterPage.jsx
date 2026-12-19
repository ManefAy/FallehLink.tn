import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Info,
  Loader2,
  ShoppingBasket,
  Tractor,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { GOUVERNORATS_TUNISIE, USER_ROLES } from '../lib/constants';
import { getHomePathForRole } from '../components/layout/Navbar';

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole =
    searchParams.get('role') === USER_ROLES.AGRICULTEUR
      ? USER_ROLES.AGRICULTEUR
      : USER_ROLES.CLIENT;

  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState(initialRole);
  const [form, setForm] = useState({
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    gouvernorat: 'Sfax',
    password: '',
    password_confirmation: '',
    adresse_par_defaut: '',
    nom_exploitation: '',
    delegation: '',
    adresse_exploitation: '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isFarmer = role === USER_ROLES.AGRICULTEUR;

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.password !== form.password_confirmation) {
      setError('La confirmation du mot de passe ne correspond pas.');
      return;
    }

    const payload = {
      role,
      prenom: form.prenom.trim(),
      nom: form.nom.trim(),
      email: form.email.trim(),
      telephone: form.telephone.trim() || null,
      gouvernorat: form.gouvernorat,
      password: form.password,
      password_confirmation: form.password_confirmation,
    };

    if (isFarmer) {
      payload.nom_exploitation = form.nom_exploitation.trim();
      payload.delegation = form.delegation.trim();
      payload.adresse_exploitation = form.adresse_exploitation.trim();
      payload.description = form.description.trim() || null;
    } else {
      payload.adresse_par_defaut = form.adresse_par_defaut.trim() || null;
    }

    setSubmitting(true);
    try {
      const data = await register(payload);
      notify(
        isFarmer
          ? 'Compte agriculteur créé ! Soumettez vos justificatifs pour activer vos ventes.'
          : 'Votre compte client est prêt !',
        'success'
      );
      navigate(getHomePathForRole(data.user?.role), { replace: true });
    } catch (err) {
      setError(err?.message || "Erreur lors de l'inscription.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    'mt-1 w-full rounded-2xl border border-emerald-900/15 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20';

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-[2.25rem] p-6 shadow-xl sm:p-10">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-emerald-950 sm:text-4xl">
            Rejoindre FellahLink
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Choisissez votre profil. Vous avez déjà un compte ?{' '}
            <Link
              to="/connexion"
              className="font-bold text-emerald-800 underline decoration-emerald-400 underline-offset-4"
            >
              Connectez-vous
            </Link>
          </p>
        </div>

        {/* Role Selector */}
        <div className="mt-6 grid grid-cols-2 gap-3 rounded-3xl bg-emerald-950/5 p-1.5">
          {[
            {
              value: USER_ROLES.CLIENT,
              title: 'Compte Client',
              subtitle: 'Acheter produits & paniers',
              icon: ShoppingBasket,
            },
            {
              value: USER_ROLES.AGRICULTEUR,
              title: 'Compte Agriculteur',
              subtitle: 'Vendre mes récoltes',
              icon: Tractor,
            },
          ].map((option) => {
            const Icon = option.icon;
            const active = role === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setRole(option.value);
                  setError('');
                }}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${
                  active
                    ? 'bg-fellah-gradient text-white shadow-md'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    active ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <span className="block text-sm font-bold">{option.title}</span>
                  <span
                    className={`block text-[11px] ${
                      active ? 'text-emerald-100' : 'text-slate-500'
                    }`}
                  >
                    {option.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Personal Info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700">Prénom *</label>
              <input
                type="text"
                required
                value={form.prenom}
                onChange={(e) => updateField('prenom', e.target.value)}
                placeholder="Ex : Mohamed"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Nom *</label>
              <input
                type="text"
                required
                value={form.nom}
                onChange={(e) => updateField('nom', e.target.value)}
                placeholder="Ex : Trabelsi"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700">E-mail *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="nom@domaine.tn"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Téléphone</label>
              <input
                type="tel"
                value={form.telephone}
                onChange={(e) => updateField('telephone', e.target.value)}
                placeholder="+216 98 000 000"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700">Gouvernorat *</label>
              <select
                value={form.gouvernorat}
                onChange={(e) => updateField('gouvernorat', e.target.value)}
                className={inputClass}
              >
                {GOUVERNORATS_TUNISIE.map((gov) => (
                  <option key={gov} value={gov}>
                    {gov}
                  </option>
                ))}
              </select>
            </div>

            {!isFarmer && (
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Adresse de livraison par défaut
                </label>
                <input
                  type="text"
                  value={form.adresse_par_defaut}
                  onChange={(e) => updateField('adresse_par_defaut', e.target.value)}
                  placeholder="Rue, quartier, ville..."
                  className={inputClass}
                />
              </div>
            )}
          </div>

          {/* Agriculteur extra fields */}
          <AnimatePresence initial={false}>
            {isFarmer && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 overflow-hidden rounded-3xl border border-emerald-200/80 bg-emerald-50/50 p-5"
              >
                <div className="flex items-start gap-2.5 text-xs text-emerald-900">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <p>
                    <strong>Vérification requise :</strong> après votre inscription, votre profil
                    aura le statut <code>EN_ATTENTE</code>. Vous pourrez déposer votre justificatif
                    dans votre espace afin qu&apos;un administrateur active votre badge{' '}
                    <strong>« Producteur vérifié »</strong>.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Nom de l&apos;exploitation *
                    </label>
                    <input
                      type="text"
                      required={isFarmer}
                      value={form.nom_exploitation}
                      onChange={(e) => updateField('nom_exploitation', e.target.value)}
                      placeholder="Ex : Domaine El Zeitouna"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700">Délégation *</label>
                    <input
                      type="text"
                      required={isFarmer}
                      value={form.delegation}
                      onChange={(e) => updateField('delegation', e.target.value)}
                      placeholder="Ex : Agareb, Menzel Bouzelfa..."
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Adresse de l&apos;exploitation *
                  </label>
                  <input
                    type="text"
                    required={isFarmer}
                    value={form.adresse_exploitation}
                    onChange={(e) => updateField('adresse_exploitation', e.target.value)}
                    placeholder="Ex : Route d'Agareb Km 12"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Présentation de vos cultures
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Décrivez vos spécialités (huile d'olive, maraîchage, agrumes...)"
                    className={inputClass}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Passwords */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Mot de passe (8 caractères min.) *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Confirmer le mot de passe *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password_confirmation}
                onChange={(e) => updateField('password_confirmation', e.target.value)}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-fellah-gradient inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:brightness-110 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {isFarmer ? 'Créer mon compte agriculteur' : 'Créer mon compte client'}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
