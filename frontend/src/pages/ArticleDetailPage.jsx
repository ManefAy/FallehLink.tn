import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Minus,
  Package,
  Plus,
  ShoppingBasket,
  Sprout,
  Store,
} from 'lucide-react';
import { api } from '../lib/api';
import {
  formatTnd,
  resolveArticleImage,
  TYPE_ARTICLE,
} from '../lib/constants';
import { TiltCard } from '../components/ui/TiltCard';
import { SingleFarmerModal } from '../components/catalogue/SingleFarmerModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function ArticleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isClient, role } = useAuth();
  const { notify } = useToast();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantite, setQuantite] = useState(1);
  const [adding, setAdding] = useState(false);
  const [conflictItem, setConflictItem] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.catalogue
      .article(id)
      .then((res) => {
        if (active) {
          setArticle(res?.data || res);
          setQuantite(1);
        }
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Article introuvable.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="glass-panel flex items-center gap-3 rounded-2xl px-6 py-4 text-sm font-semibold text-emerald-900">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          Chargement de la fiche article...
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="glass-panel rounded-3xl p-10">
          <h1 className="text-2xl font-bold text-slate-900">Article indisponible</h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Link
            to="/catalogue"
            className="bg-fellah-gradient mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour au catalogue
          </Link>
        </div>
      </div>
    );
  }

  const isBox = article.type === TYPE_ARTICLE.PANIER_SAISONNIER;
  const maxStock = Number(article.stock_disponible || 0);
  const inStock = maxStock > 0;
  const step = isBox ? 1 : 1;
  const profil = article.agriculteur?.profil_agriculteur;
  const region = article.origine_region || profil?.gouvernorat || article.agriculteur?.gouvernorat;

  async function handleAddToCart() {
    if (!isAuthenticated) {
      notify('Connectez-vous en tant que Client pour commander.', 'info');
      navigate('/connexion');
      return;
    }

    if (!isClient) {
      notify(
        `Votre compte actuel (${role}) ne peut pas passer de commande. Utilisez un compte Client distinct.`,
        'warning'
      );
      return;
    }

    setAdding(true);
    try {
      await api.panier.ajouterArticle({
        article_vendable_id: article.id,
        quantite,
      });
      notify(
        `${quantite} × « ${article.nom} » ajouté à votre panier !`,
        'success'
      );
    } catch (err) {
      const msg = err?.message || "Impossible d'ajouter au panier.";
      if (msg.toLowerCase().includes('autre agriculteur')) {
        setConflictItem({ article, quantite });
      } else {
        notify(msg, 'error');
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/catalogue"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 transition hover:text-emerald-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour au catalogue
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Left 3D Visual */}
        <div className="lg:col-span-6">
          <TiltCard maxTilt={5} className="overflow-hidden rounded-[2rem] shadow-xl">
            <div className="relative">
              <img
                src={resolveArticleImage(article)}
                alt={article.nom}
                className="h-[360px] w-full object-cover sm:h-[460px]"
              />
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-md ${
                    isBox ? 'bg-amber-500 text-white' : 'bg-emerald-900 text-white'
                  }`}
                >
                  {isBox ? <Package className="h-4 w-4" /> : <Sprout className="h-4 w-4" />}
                  {isBox ? 'Panier saisonnier' : article.categorie?.nom || 'Produit frais'}
                </span>

                {article.est_perissable && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-emerald-900 backdrop-blur-md">
                    <Clock className="h-3.5 w-3.5 text-emerald-600" />
                    Produit frais périssable
                  </span>
                )}
              </div>
            </div>
          </TiltCard>
        </div>

        {/* Right Details */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            {region && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-emerald-900">
                <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                Origine : {region}
              </span>
            )}
            {isBox && article.saison && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-amber-900">
                <Calendar className="h-3.5 w-3.5 text-amber-700" />
                Saison : {article.saison}
              </span>
            )}
            <span
              className={`rounded-full px-3 py-1 ${
                inStock
                  ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {inStock
                ? `Stock disponible : ${maxStock} ${article.unite}`
                : 'Rupture de stock'}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold text-emerald-950 sm:text-4xl">
            {article.nom}
          </h1>

          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-900">
              {formatTnd(article.prix_unitaire)}
            </span>
            <span className="text-sm font-medium text-slate-500">
              / {article.unite || 'unité'}
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
            {article.description ||
              'Article issu directement de la production locale tunisienne, avec stock contrôlé en temps réel.'}
          </p>

          {/* Seasonal box composition */}
          {isBox && Array.isArray(article.produits_inclus) && article.produits_inclus.length > 0 && (
            <div className="glass-panel mt-6 rounded-3xl p-5">
              <h2 className="font-sans text-xs font-extrabold tracking-wider text-amber-900 uppercase">
                Composition du panier saisonnier
              </h2>
              <ul className="mt-3 divide-y divide-emerald-950/10">
                {article.produits_inclus.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between py-2 text-sm"
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      {item.nom}
                    </span>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                      {item.quantite_incluse} {item.unite}
                    </span>
                  </li>
                ))}
              </ul>
              {(article.date_debut_disponibilite || article.date_fin_disponibilite) && (
                <p className="mt-3 text-xs text-slate-500">
                  Disponibilité :{' '}
                  {article.date_debut_disponibilite || 'immédiate'}
                  {article.date_fin_disponibilite
                    ? ` → ${article.date_fin_disponibilite}`
                    : ''}
                </p>
              )}
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="glass-panel mt-6 rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="block text-xs font-semibold text-slate-500">
                  Quantité ({article.unite})
                </span>
                <div className="mt-1.5 inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white p-1">
                  <button
                    type="button"
                    disabled={quantite <= step}
                    onClick={() => setQuantite((q) => Math.max(step, Number((q - step).toFixed(2))))}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-700 transition hover:bg-emerald-50 disabled:opacity-40"
                    aria-label="Diminuer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min="0.5"
                    max={maxStock}
                    step={isBox ? '1' : '0.5'}
                    value={quantite}
                    onChange={(e) => {
                      const val = Math.min(maxStock, Math.max(0.5, Number(e.target.value) || 1));
                      setQuantite(isBox ? Math.round(val) : val);
                    }}
                    className="w-16 text-center text-sm font-bold text-slate-900 outline-none"
                  />
                  <button
                    type="button"
                    disabled={quantite >= maxStock}
                    onClick={() =>
                      setQuantite((q) => Math.min(maxStock, Number((q + step).toFixed(2))))
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-700 transition hover:bg-emerald-50 disabled:opacity-40"
                    aria-label="Augmenter"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="text-right">
                <span className="block text-xs text-slate-500">Sous-total estimé</span>
                <span className="text-xl font-extrabold text-emerald-950">
                  {formatTnd(article.prix_unitaire * quantite)}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!inStock || adding}
                onClick={handleAddToCart}
                className="bg-fellah-gradient inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {adding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShoppingBasket className="h-4 w-4" />
                )}
                {inStock ? 'Ajouter au panier' : 'Article épuisé'}
              </button>

              {isClient && (
                <Link
                  to="/client/panier"
                  className="inline-flex items-center justify-center rounded-full border border-emerald-900/15 bg-white px-5 py-3.5 text-sm font-bold text-emerald-950 transition hover:bg-emerald-50"
                >
                  Voir mon panier
                </Link>
              )}
            </div>
          </div>

          {/* Verified Farmer Card */}
          {article.agriculteur && (
            <Link
              to={`/agriculteurs/${article.agriculteur.id}`}
              className="glass-panel mt-6 flex items-center justify-between gap-4 rounded-3xl p-5 transition hover:border-emerald-300"
            >
              <div className="flex items-center gap-3.5">
                <div className="bg-fellah-gradient flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md">
                  <Store className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-sans text-sm font-extrabold text-slate-900">
                      {profil?.nom_exploitation || article.agriculteur.nom_complet}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                      Producteur vérifié
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {article.agriculteur.nom_complet} ·{' '}
                    {[profil?.delegation, profil?.gouvernorat || article.agriculteur.gouvernorat]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-800">
                Voir tous ses produits →
              </span>
            </Link>
          )}
        </div>
      </div>

      <SingleFarmerModal
        pendingItem={conflictItem}
        onClose={() => setConflictItem(null)}
      />
    </div>
  );
}
