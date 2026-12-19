import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Loader2,
  MapPin,
  Package,
  ShoppingBasket,
  Sprout,
} from 'lucide-react';
import { TiltCard } from '../ui/TiltCard';
import { api } from '../../lib/api';
import {
  formatTnd,
  resolveArticleImage,
  TYPE_ARTICLE,
} from '../../lib/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function ArticleCard({ article, onConflictReplace }) {
  const { isAuthenticated, isClient, role } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const isBox = article.type === TYPE_ARTICLE.PANIER_SAISONNIER;
  const imageSrc = resolveArticleImage(article);
  const inStock = Number(article.stock_disponible) > 0;
  const farmerName =
    article.agriculteur?.profil_agriculteur?.nom_exploitation ||
    article.agriculteur?.nom_complet ||
    'Exploitation vérifiée';
  const region =
    article.origine_region ||
    article.agriculteur?.profil_agriculteur?.gouvernorat ||
    article.agriculteur?.gouvernorat ||
    'Tunisie';

  async function handleQuickAdd(e) {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      notify('Connectez-vous avec un compte Client pour ajouter au panier.', 'info');
      navigate('/connexion');
      return;
    }

    if (!isClient) {
      notify(
        `Action réservée aux clients (votre rôle actuel : ${role}). Créez un compte Client distinct pour commander.`,
        'warning'
      );
      return;
    }

    setAdding(true);
    try {
      await api.panier.ajouterArticle({
        article_vendable_id: article.id,
        quantite: 1,
      });
      notify(`« ${article.nom} » ajouté à votre panier !`, 'success');
    } catch (err) {
      const msg = err?.message || "Impossible d'ajouter l'article.";
      if (msg.toLowerCase().includes('autre agriculteur') && onConflictReplace) {
        onConflictReplace(article, 1);
      } else {
        notify(msg, 'error');
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <TiltCard
      maxTilt={5}
      className="glass-panel group flex h-full flex-col rounded-3xl transition-all duration-300 hover:shadow-xl hover:shadow-emerald-900/12"
    >
      {/* Image */}
      <Link to={`/articles/${article.id}`} className="relative block h-52 overflow-hidden">
        <img
          src={imageSrc}
          alt={article.nom}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-sm backdrop-blur-md ${
              isBox
                ? 'bg-amber-500/95 text-white'
                : 'bg-emerald-900/90 text-emerald-50'
            }`}
          >
            {isBox ? <Package className="h-3.5 w-3.5" /> : <Sprout className="h-3.5 w-3.5" />}
            {isBox ? 'Panier saisonnier' : article.categorie?.nom || 'Produit frais'}
          </span>

          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur-md ${
              inStock
                ? 'bg-white/90 text-emerald-800'
                : 'bg-rose-600/90 text-white'
            }`}
          >
            {inStock
              ? `${article.stock_disponible} ${article.unite || ''}`.trim()
              : 'Épuisé'}
          </span>
        </div>

        {/* Bottom region & perishable info */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs font-medium text-white">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 backdrop-blur-sm">
            <MapPin className="h-3.5 w-3.5 text-amber-300" />
            {region}
          </span>
          {article.est_perissable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/35 px-2.5 py-1 text-[11px] backdrop-blur-sm">
              <Clock className="h-3 w-3" /> Récolte fraîche
            </span>
          )}
          {isBox && article.saison && (
            <span className="rounded-full bg-amber-400/30 px-2.5 py-1 text-[11px] backdrop-blur-sm">
              Saison : {article.saison}
            </span>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        {article.agriculteur && (
          <Link
            to={`/agriculteurs/${article.agriculteur.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 transition hover:text-emerald-600"
          >
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span className="truncate">{farmerName}</span>
          </Link>
        )}

        <Link to={`/articles/${article.id}`} className="mt-1.5 block">
          <h3 className="font-display line-clamp-1 text-lg font-bold text-slate-900 transition group-hover:text-emerald-800">
            {article.nom}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {article.description || 'Produit agricole tunisien issu d’une exploitation vérifiée.'}
        </p>

        {/* Included items preview for seasonal boxes */}
        {isBox && Array.isArray(article.produits_inclus) && article.produits_inclus.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {article.produits_inclus.slice(0, 3).map((prod) => (
              <span
                key={prod.id}
                className="rounded-lg bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900 ring-1 ring-amber-200/70"
              >
                {prod.quantite_incluse} {prod.unite} {prod.nom}
              </span>
            ))}
            {article.produits_inclus.length > 3 && (
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                +{article.produits_inclus.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer price + actions */}
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-emerald-950/10 pt-4 mt-4">
          <div>
            <span className="block text-lg font-extrabold text-emerald-950">
              {formatTnd(article.prix_unitaire)}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              par {article.unite || 'unité'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              to={`/articles/${article.id}`}
              aria-label="Voir la fiche"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-emerald-900/15 bg-white text-emerald-900 transition hover:bg-emerald-50"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            {Boolean(article.id) && !String(article.id).startsWith('demo-') && (
              <button
                type="button"
                disabled={!inStock || adding}
                onClick={handleQuickAdd}
                className="bg-fellah-gradient inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {adding ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ShoppingBasket className="h-3.5 w-3.5" />
                )}
                Ajouter
              </button>
            )}
          </div>
        </div>
      </div>
    </TiltCard>
  );
}
