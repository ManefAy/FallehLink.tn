import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BadgeCheck,
  Calendar,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Truck,
  UserCheck,
} from 'lucide-react';
import { api } from '../../lib/api';
import { COMMANDE_STATUTS, formatTnd, GOUVERNORATS_TUNISIE } from '../../lib/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const TIMELINE_STEPS = [
  { key: 'EN_ATTENTE', label: 'En attente' },
  { key: 'CONFIRMEE', label: 'Confirmée' },
  { key: 'EN_PREPARATION', label: 'Préparation' },
  { key: 'EN_LIVRAISON', label: 'En route' },
  { key: 'LIVREE', label: 'Livrée' },
];

export function ClientCommandesPage() {
  const { user, updateProfile } = useAuth();
  const { notify } = useToast();

  const [commandes, setCommandes] = useState([]);
  const [statutFilter, setStatutFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [payingId, setPayingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  // Quick client profile drawer
  const [showProfile, setShowProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    telephone: user?.telephone || '',
    gouvernorat: user?.gouvernorat || 'Sfax',
    adresse_par_defaut: user?.adresse_par_defaut || '',
  });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.commandes.list({
        statut: statutFilter || undefined,
        per_page: 25,
      });
      const list = res?.data || [];
      setCommandes(list);
      if (list.length > 0 && expandedId === null) {
        setExpandedId(list[0].id);
      }
    } catch (err) {
      notify(err?.message || 'Impossible de charger vos commandes.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statutFilter, notify, expandedId]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  async function handleSimulatePayment(commandeId) {
    setPayingId(commandeId);
    try {
      await api.commandes.simulerPaiement(commandeId, { reussite: true });
      notify('Paiement simulé validé avec succès !', 'success');
      fetchOrders();
    } catch (err) {
      notify(err?.message || 'Erreur lors de la simulation du paiement.', 'error');
    } finally {
      setPayingId(null);
    }
  }

  async function handleCancelOrder(commandeId) {
    setCancellingId(commandeId);
    try {
      await api.commandes.annuler(commandeId);
      notify('Commande annulée. Le stock a été restitué au producteur.', 'success');
      fetchOrders();
    } catch (err) {
      notify(err?.message || "Impossible d'annuler cette commande.", 'error');
    } finally {
      setCancellingId(null);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      notify('Coordonnées mises à jour.', 'success');
      setShowProfile(false);
    } catch (err) {
      notify(err?.message || 'Erreur de mise à jour.', 'error');
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-emerald-950 sm:text-4xl">Mes Commandes</h1>
          <p className="mt-1 text-sm text-slate-600">
            Suivez l&apos;avancement de vos commandes, vos livraisons par zone et vos paiements
            simulés.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowProfile((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white px-4 py-2 text-xs font-bold text-emerald-950 shadow-2xs transition hover:bg-emerald-50"
        >
          <UserCheck className="h-4 w-4 text-emerald-700" />
          Mes coordonnées de livraison
        </button>
      </div>

      {/* Collapsible Profile Editor */}
      <AnimatePresence>
        {showProfile && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSaveProfile}
            className="glass-panel mt-5 overflow-hidden rounded-3xl p-5"
          >
            <h2 className="font-sans text-sm font-bold text-emerald-950">
              Coordonnées Client ({user?.nom_complet})
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Téléphone</label>
                <input
                  type="text"
                  value={profileForm.telephone}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, telephone: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Gouvernorat</label>
                <select
                  value={profileForm.gouvernorat}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, gouvernorat: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2 text-xs"
                >
                  {GOUVERNORATS_TUNISIE.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Adresse par défaut
                </label>
                <input
                  type="text"
                  value={profileForm.adresse_par_defaut}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, adresse_par_defaut: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowProfile(false)}
                className="rounded-full px-4 py-1.5 text-xs font-semibold text-slate-600"
              >
                Fermer
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="bg-fellah-gradient rounded-full px-5 py-1.5 text-xs font-bold text-white"
              >
                {savingProfile ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filter Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { value: '', label: 'Toutes' },
          { value: 'EN_ATTENTE', label: 'En attente' },
          { value: 'CONFIRMEE', label: 'Confirmées' },
          { value: 'EN_PREPARATION', label: 'En préparation' },
          { value: 'EN_LIVRAISON', label: 'En livraison' },
          { value: 'LIVREE', label: 'Livrées' },
          { value: 'ANNULEE', label: 'Annulées' },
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

      {/* Orders List */}
      <div className="mt-6 space-y-4">
        {loading ? (
          <div className="glass-panel flex items-center justify-center gap-3 rounded-3xl p-12 text-sm font-semibold text-emerald-900">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
            Chargement de l&apos;historique...
          </div>
        ) : commandes.length === 0 ? (
          <div className="glass-panel rounded-3xl p-14 text-center">
            <Package className="mx-auto h-10 w-10 text-emerald-600" />
            <h2 className="mt-3 text-xl font-bold text-slate-900">Aucune commande trouvée</h2>
            <p className="mt-1 text-sm text-slate-600">
              Vos futures commandes auprès des agriculteurs vérifiés apparaîtront ici.
            </p>
            <Link
              to="/catalogue"
              className="bg-fellah-gradient mt-5 inline-flex rounded-full px-6 py-2.5 text-xs font-bold text-white"
            >
              Découvrir le catalogue
            </Link>
          </div>
        ) : (
          commandes.map((cmd) => {
            const statutMeta = COMMANDE_STATUTS[cmd.statut] || {
              label: cmd.statut,
              className: 'bg-slate-100 text-slate-800',
            };
            const isOpen = expandedId === cmd.id;
            const stepIndex = TIMELINE_STEPS.findIndex((s) => s.key === cmd.statut);
            const isPaid = cmd.paiement?.statut === 'SIMULE_VALIDE';
            const farmerName =
              cmd.agriculteur?.profil_agriculteur?.nom_exploitation ||
              cmd.agriculteur?.nom_complet ||
              'Exploitation vérifiée';

            return (
              <div key={cmd.id} className="glass-panel overflow-hidden rounded-3xl">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : cmd.id)}
                  className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left transition hover:bg-emerald-50/40 sm:px-6"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="bg-fellah-gradient flex h-11 w-11 items-center justify-center rounded-2xl text-white">
                      <Package className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-emerald-950">
                          {cmd.numero_commande}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statutMeta.className}`}
                        >
                          {statutMeta.label}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            isPaid
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {isPaid ? 'Paiement simulé validé' : 'Paiement en attente'}
                        </span>
                      </div>
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          {farmerName}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {cmd.date_commande
                            ? new Date(cmd.date_commande).toLocaleDateString('fr-TN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })
                            : ''}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="block text-base font-extrabold text-emerald-950">
                        {formatTnd(cmd.montant_total)}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {cmd.mode_recuperation === 'LIVRAISON' ? 'Livraison' : 'Retrait ferme'}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-emerald-950/10 bg-white/60 px-5 pb-6 pt-5 sm:px-6"
                    >
                      {/* Progress Stepper */}
                      {cmd.statut !== 'ANNULEE' && (
                        <div className="mb-6 grid grid-cols-5 gap-2">
                          {TIMELINE_STEPS.map((step, idx) => {
                            const done = stepIndex >= idx;
                            return (
                              <div key={step.key} className="text-center">
                                <div
                                  className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                                    done
                                      ? 'bg-emerald-700 text-white'
                                      : 'bg-slate-200 text-slate-500'
                                  }`}
                                >
                                  {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                                </div>
                                <span
                                  className={`mt-1 block text-[11px] font-semibold ${
                                    done ? 'text-emerald-900' : 'text-slate-400'
                                  }`}
                                >
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Line items */}
                      <div className="rounded-2xl border border-emerald-900/10 bg-white p-4">
                        <h3 className="font-sans text-xs font-extrabold tracking-wider text-slate-500 uppercase">
                          Articles commandés (prix figés à l&apos;achat)
                        </h3>
                        <ul className="mt-2.5 divide-y divide-slate-100 text-xs">
                          {(cmd.lignes || []).map((ligne) => (
                            <li
                              key={ligne.id}
                              className="flex items-center justify-between py-2"
                            >
                              <div>
                                <span className="font-bold text-slate-900">
                                  {ligne.article?.nom || `Article #${ligne.article_vendable_id}`}
                                </span>
                                <span className="ml-2 text-slate-500">
                                  {ligne.quantite} × {formatTnd(ligne.prix_unitaire_fige)}
                                </span>
                              </div>
                              <span className="font-extrabold text-emerald-950">
                                {formatTnd(ligne.sous_total_ligne)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Delivery & Payment Footer */}
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-emerald-900/10 bg-white p-4 text-xs">
                          <p className="flex items-center gap-1.5 font-bold text-slate-900">
                            {cmd.mode_recuperation === 'LIVRAISON' ? (
                              <>
                                <Truck className="h-4 w-4 text-emerald-700" />
                                Livraison par zone
                              </>
                            ) : (
                              <>
                                <MapPin className="h-4 w-4 text-amber-600" />
                                Retrait direct à l&apos;exploitation
                              </>
                            )}
                          </p>
                          {cmd.livraison ? (
                            <div className="mt-2 space-y-1 text-slate-600">
                              <p>
                                Zone :{' '}
                                <strong>
                                  {cmd.zone_livraison?.nom_zone ||
                                    cmd.livraison.zone_livraison?.nom_zone}
                                </strong>
                              </p>
                              <p>Adresse : {cmd.livraison.adresse_livraison}</p>
                              {cmd.livraison.date_prevue && (
                                <p>Date prévue : {cmd.livraison.date_prevue}</p>
                              )}
                            </div>
                          ) : (
                            <p className="mt-2 text-slate-600">
                              Adresse ferme :{' '}
                              {cmd.agriculteur?.profil_agriculteur?.adresse_exploitation ||
                                cmd.agriculteur?.gouvernorat}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col justify-between rounded-2xl border border-emerald-900/10 bg-white p-4 text-xs">
                          <div className="space-y-1">
                            <div className="flex justify-between text-slate-600">
                              <span>Sous-total produits</span>
                              <span>{formatTnd(cmd.sous_total_produits)}</span>
                            </div>
                            <div className="flex justify-between text-slate-600">
                              <span>Frais de livraison</span>
                              <span>{formatTnd(cmd.frais_livraison)}</span>
                            </div>
                            <div className="flex justify-between border-t border-slate-100 pt-1.5 text-sm font-extrabold text-emerald-950">
                              <span>Total</span>
                              <span>{formatTnd(cmd.montant_total)}</span>
                            </div>
                          </div>

                          {!isPaid && cmd.statut !== 'ANNULEE' && (
                            <button
                              type="button"
                              disabled={payingId === cmd.id}
                              onClick={() => handleSimulatePayment(cmd.id)}
                              className="bg-fellah-gradient mt-3 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-white shadow-sm"
                            >
                              {payingId === cmd.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CreditCard className="h-3.5 w-3.5" />
                              )}
                              Simuler le paiement maintenant
                            </button>
                          )}

                          {cmd.annulable_par_client && (
                            <button
                              type="button"
                              disabled={cancellingId === cmd.id}
                              onClick={() => handleCancelOrder(cmd.id)}
                              className="mt-3 ml-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                            >
                              {cancellingId === cmd.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                              Annuler la commande
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
