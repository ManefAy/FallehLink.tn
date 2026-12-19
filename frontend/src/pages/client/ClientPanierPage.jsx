import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShoppingBasket,
  Sparkles,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import { api } from '../../lib/api';
import { formatTnd, resolveArticleImage } from '../../lib/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const PAYMENT_METHODS = [
  { id: 'CARTE_BANCAIRE_SIMULEE', label: 'Carte bancaire / CIB (Simulé)' },
  { id: 'D17_FLOUCI_SIMULE', label: 'Paiement mobile D17 / Flouci (Simulé)' },
  { id: 'PAIEMENT_SIMULE', label: 'Paiement direct FellahLink (Simulé)' },
];

export function ClientPanierPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [panier, setPanier] = useState(null);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [clearing, setClearing] = useState(false);

  // Checkout state
  const [modeRecuperation, setModeRecuperation] = useState('LIVRAISON');
  const [zoneId, setZoneId] = useState('');
  const [adresseLivraison, setAdresseLivraison] = useState(user?.adresse_par_defaut || '');
  const [methodePaiement, setMethodePaiement] = useState('CARTE_BANCAIRE_SIMULEE');
  const [autoSimulatePay, setAutoSimulatePay] = useState(true);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const loadCartAndZones = useCallback(async () => {
    setLoading(true);
    try {
      const [cartRes, zonesRes] = await Promise.all([
        api.panier.show(),
        api.catalogue.zonesLivraison(),
      ]);
      const cartData = cartRes?.data || cartRes;
      const zonesList = zonesRes?.data || [];
      setPanier(cartData);
      setZones(zonesList);
      if (zonesList.length > 0) {
        const matchingGov = zonesList.find((z) => z.gouvernorat === user?.gouvernorat);
        setZoneId(String((matchingGov || zonesList[0]).id));
      }
    } catch (err) {
      notify(err?.message || 'Impossible de charger votre panier.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify, user?.gouvernorat]);

  useEffect(() => {
    loadCartAndZones();
  }, [loadCartAndZones]);

  useEffect(() => {
    if (user?.adresse_par_defaut && !adresseLivraison) {
      setAdresseLivraison(user.adresse_par_defaut);
    }
  }, [user?.adresse_par_defaut, adresseLivraison]);

  const lignes = panier?.lignes || [];
  const selectedZone = useMemo(
    () => zones.find((z) => String(z.id) === String(zoneId)) || null,
    [zones, zoneId]
  );

  const sousTotal = Number(panier?.sous_total_produits || 0);
  const fraisLivraison =
    modeRecuperation === 'LIVRAISON' && selectedZone
      ? Number(selectedZone.frais_client || 0)
      : 0;
  const totalAPayer = sousTotal + fraisLivraison;

  async function handleUpdateQty(ligne, nextQty) {
    if (nextQty <= 0) return;
    setUpdatingId(ligne.id);
    try {
      const res = await api.panier.mettreAJourQuantite(ligne.id, nextQty);
      setPanier(res?.panier || res?.data || res);
    } catch (err) {
      notify(err?.message || 'Impossible de modifier la quantité.', 'error');
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleRemoveLine(ligneId) {
    setUpdatingId(ligneId);
    try {
      const res = await api.panier.retirerArticle(ligneId);
      setPanier(res?.panier || res?.data || res);
      notify('Article retiré du panier.', 'info');
    } catch (err) {
      notify(err?.message || 'Impossible de retirer cet article.', 'error');
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleClearCart() {
    setClearing(true);
    try {
      const res = await api.panier.vider();
      setPanier(res?.panier || res?.data || res);
      notify('Panier vidé.', 'info');
    } catch (err) {
      notify(err?.message || 'Impossible de vider le panier.', 'error');
    } finally {
      setClearing(false);
    }
  }

  async function handleCheckout(e) {
    e.preventDefault();
    if (modeRecuperation === 'LIVRAISON') {
      if (!zoneId) {
        notify('Veuillez choisir une zone de livraison.', 'warning');
        return;
      }
      if (!adresseLivraison.trim()) {
        notify('Veuillez saisir votre adresse de livraison.', 'warning');
        return;
      }
    }

    setSubmittingOrder(true);
    try {
      const payload = {
        mode_recuperation: modeRecuperation,
        zone_livraison_id: modeRecuperation === 'LIVRAISON' ? Number(zoneId) : null,
        adresse_livraison:
          modeRecuperation === 'LIVRAISON' ? adresseLivraison.trim() : null,
        methode_paiement: methodePaiement,
      };

      const res = await api.commandes.create(payload);
      let createdOrder = res?.commande || res?.data;

      if (autoSimulatePay && createdOrder?.id) {
        const payRes = await api.commandes.simulerPaiement(createdOrder.id, {
          reussite: true,
        });
        createdOrder = {
          ...createdOrder,
          statut: 'CONFIRMEE',
          paiement: payRes?.paiement || createdOrder.paiement,
        };
      }

      setConfirmedOrder(createdOrder);
      setPanier((prev) => (prev ? { ...prev, lignes: [], sous_total_produits: 0, agriculteur: null } : null));
      notify('Commande enregistrée avec succès !', 'success');
    } catch (err) {
      notify(err?.message || 'Erreur lors de la validation de la commande.', 'error');
    } finally {
      setSubmittingOrder(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="glass-panel flex items-center gap-3 rounded-2xl px-6 py-4 text-sm font-semibold text-emerald-900">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          Chargement de votre panier...
        </div>
      </div>
    );
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="glass-panel rounded-[2.25rem] p-8 text-center shadow-2xl sm:p-10"
        >
          <div className="bg-fellah-gradient mx-auto flex h-16 w-16 items-center justify-center rounded-3xl text-white shadow-lg">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5" />
            Commande validée
          </span>
          <h1 className="mt-3 text-3xl font-bold text-emerald-950">
            Merci pour votre commande !
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Numéro de commande :{' '}
            <strong className="font-mono text-emerald-900">
              {confirmedOrder.numero_commande}
            </strong>
          </p>

          <div className="mt-6 rounded-3xl border border-emerald-900/10 bg-emerald-50/50 p-5 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-600">Mode de récupération</span>
              <span className="font-bold text-slate-900">
                {confirmedOrder.mode_recuperation === 'LIVRAISON'
                  ? 'Livraison à domicile'
                  : "Retrait à l'exploitation"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Sous-total produits</span>
              <span className="font-semibold text-slate-900">
                {formatTnd(confirmedOrder.sous_total_produits)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Frais de livraison</span>
              <span className="font-semibold text-slate-900">
                {formatTnd(confirmedOrder.frais_livraison)}
              </span>
            </div>
            <div className="flex justify-between border-t border-emerald-900/10 pt-2 text-sm">
              <span className="font-bold text-emerald-950">Total TTC</span>
              <span className="font-extrabold text-emerald-900">
                {formatTnd(confirmedOrder.montant_total)}
              </span>
            </div>
            {confirmedOrder.paiement?.reference_transaction && (
              <div className="flex justify-between pt-1 text-[11px] text-emerald-800">
                <span>Réf. paiement simulé</span>
                <span className="font-mono font-bold">
                  {confirmedOrder.paiement.reference_transaction}
                </span>
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/client/commandes"
              className="bg-fellah-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-md"
            >
              Suivre ma commande
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/catalogue"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white px-6 py-3 text-sm font-bold text-emerald-950 hover:bg-emerald-50"
            >
              Continuer mes achats
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const farmer = panier?.agriculteur;
  const farmerProfil = farmer?.profil_agriculteur;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-emerald-950 sm:text-4xl">Mon Panier</h1>
          <p className="mt-1 text-sm text-slate-600">
            Vérifiez vos articles, choisissez votre mode de récupération et procédez au paiement
            simulé.
          </p>
        </div>

        {lignes.length > 0 && (
          <button
            type="button"
            disabled={clearing}
            onClick={handleClearCart}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
          >
            {clearing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
            Vider le panier
          </button>
        )}
      </div>

      {lignes.length === 0 ? (
        <div className="glass-panel mt-8 rounded-[2rem] p-14 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-700">
            <ShoppingBasket className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">Votre panier est vide</h2>
          <p className="mt-2 mx-auto max-w-md text-sm text-slate-600">
            Découvrez les récoltes fraîches et paniers saisonniers de nos agriculteurs tunisiens
            vérifiés.
          </p>
          <Link
            to="/catalogue"
            className="bg-fellah-gradient mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-md"
          >
            Explorer le catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left: Cart Lines */}
          <div className="space-y-4 lg:col-span-7">
            {/* Single-Farmer Banner */}
            {farmer && (
              <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-3xl border-emerald-200/80 bg-emerald-50/70 p-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="bg-fellah-gradient flex h-11 w-11 items-center justify-center rounded-2xl text-white">
                    <Store className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-extrabold text-emerald-950">
                        {farmerProfil?.nom_exploitation || farmer.nom_complet}
                      </span>
                      <BadgeCheck className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="text-xs text-emerald-800">
                      Commande directe chez cet agriculteur ({farmerProfil?.gouvernorat || farmer.gouvernorat})
                    </p>
                  </div>
                </div>
                <Link
                  to={`/agriculteurs/${farmer.id}`}
                  className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-emerald-900 shadow-2xs transition hover:bg-emerald-100"
                >
                  + Ajouter d&apos;autres produits de cette ferme
                </Link>
              </div>
            )}

            {/* Items */}
            {lignes.map((ligne) => {
              const article = ligne.article || {};
              const busy = updatingId === ligne.id;
              const maxStock = Number(article.stock_disponible || 999);

              return (
                <motion.div
                  key={ligne.id}
                  layout
                  className="glass-panel flex flex-col gap-4 rounded-3xl p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <Link
                    to={`/articles/${article.id}`}
                    className="h-24 w-full shrink-0 overflow-hidden rounded-2xl sm:w-28"
                  >
                    <img
                      src={resolveArticleImage(article)}
                      alt={article.nom}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/articles/${article.id}`}
                      className="font-display text-lg font-bold text-slate-900 hover:text-emerald-800"
                    >
                      {article.nom}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatTnd(article.prix_unitaire)} / {article.unite} · Stock dispo :{' '}
                      {article.stock_disponible} {article.unite}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white p-1">
                        <button
                          type="button"
                          disabled={busy || ligne.quantite <= 1}
                          onClick={() => handleUpdateQty(ligne, Number((ligne.quantite - 1).toFixed(2)))}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-700 hover:bg-emerald-50 disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-10 text-center text-xs font-extrabold text-slate-900">
                          {ligne.quantite}
                        </span>
                        <button
                          type="button"
                          disabled={busy || ligne.quantite >= maxStock}
                          onClick={() => handleUpdateQty(ligne, Number((ligne.quantite + 1).toFixed(2)))}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-700 hover:bg-emerald-50 disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-base font-extrabold text-emerald-950">
                          {formatTnd(ligne.sous_total)}
                        </span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleRemoveLine(ligne.id)}
                          className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Supprimer la ligne"
                        >
                          {busy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right: Checkout & Delivery Form */}
          <div className="lg:col-span-5">
            <form onSubmit={handleCheckout} className="glass-panel sticky top-24 rounded-[2rem] p-6 sm:p-7">
              <h2 className="text-xl font-bold text-emerald-950">
                Finaliser la commande
              </h2>

              {/* Mode de récupération */}
              <div className="mt-5">
                <span className="block text-xs font-bold text-slate-700">
                  Mode de récupération
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModeRecuperation('LIVRAISON')}
                    className={`flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                      modeRecuperation === 'LIVRAISON'
                        ? 'border-emerald-700 bg-emerald-50/90 text-emerald-950 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Truck className="h-4 w-4 text-emerald-700" />
                    <span className="mt-1.5 text-xs font-bold">Livraison par zone</span>
                    <span className="text-[11px] text-slate-500">À votre adresse</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModeRecuperation('RETRAIT')}
                    className={`flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                      modeRecuperation === 'RETRAIT'
                        ? 'border-emerald-700 bg-emerald-50/90 text-emerald-950 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <MapPin className="h-4 w-4 text-amber-600" />
                    <span className="mt-1.5 text-xs font-bold">Retrait ferme</span>
                    <span className="text-[11px] text-emerald-700 font-semibold">Gratuit (0 TND)</span>
                  </button>
                </div>
              </div>

              {/* Delivery Zone & Address */}
              {modeRecuperation === 'LIVRAISON' && (
                <div className="mt-4 space-y-3.5 rounded-2xl border border-emerald-900/10 bg-white/80 p-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Zone de livraison *
                    </label>
                    <select
                      required
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-600"
                    >
                      {zones.length === 0 && (
                        <option value="">Aucune zone active disponible</option>
                      )}
                      {zones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.nom_zone} ({z.gouvernorat}) — {formatTnd(z.frais_client)} · ~
                          {z.delai_estime_jours} j
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Adresse complète de livraison *
                    </label>
                    <input
                      type="text"
                      required
                      value={adresseLivraison}
                      onChange={(e) => setAdresseLivraison(e.target.value)}
                      placeholder="Rue, numéro, quartier, ville..."
                      className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>
              )}

              {/* Simulated Payment */}
              <div className="mt-4">
                <label className="block text-xs font-bold text-slate-700">
                  Méthode de paiement simulé
                </label>
                <select
                  value={methodePaiement}
                  onChange={(e) => setMethodePaiement(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-emerald-900/15 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-600"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>

                <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={autoSimulatePay}
                    onChange={(e) => setAutoSimulatePay(e.target.checked)}
                    className="h-4 w-4 rounded accent-emerald-700"
                  />
                  Valider immédiatement le paiement simulé
                </label>
              </div>

              {/* Financial Recap */}
              <div className="mt-6 space-y-2 border-t border-emerald-950/10 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Sous-total produits</span>
                  <span className="font-semibold text-slate-900">{formatTnd(sousTotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Frais de livraison</span>
                  <span className="font-semibold text-slate-900">
                    {modeRecuperation === 'RETRAIT' ? 'Gratuit' : formatTnd(fraisLivraison)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-emerald-950/10 pt-3 text-base">
                  <span className="font-bold text-emerald-950">Montant total à payer</span>
                  <span className="text-xl font-extrabold text-emerald-900">
                    {formatTnd(totalAPayer)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingOrder}
                className="bg-fellah-gradient mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:brightness-110 disabled:opacity-60"
              >
                {submittingOrder ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Confirmer la commande ({formatTnd(totalAPayer)})
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
