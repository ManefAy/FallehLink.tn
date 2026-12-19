import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Info,
  Loader2,
  MapPin,
  Phone,
  Sprout,
  Tractor,
} from 'lucide-react';
import { api } from '../lib/api';
import { ASSETS, TYPE_ARTICLE } from '../lib/constants';
import { ArticleCard } from '../components/catalogue/ArticleCard';
import { SingleFarmerModal } from '../components/catalogue/SingleFarmerModal';

export function AgriculteurDetailPage() {
  const { id } = useParams();
  const [agriculteur, setAgriculteur] = useState(null);
  const [articles, setArticles] = useState([]);
  const [filterType, setFilterType] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [conflictItem, setConflictItem] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.catalogue
      .agriculteur(id)
      .then((res) => {
        if (active) {
          setAgriculteur(res?.agriculteur || null);
          setArticles(Array.isArray(res?.articles) ? res.articles : res?.articles?.data || []);
        }
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Exploitation introuvable.');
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
          Chargement de l&apos;exploitation...
        </div>
      </div>
    );
  }

  if (error || !agriculteur) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="glass-panel rounded-3xl p-10">
          <h1 className="text-2xl font-bold text-slate-900">Producteur introuvable</h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Link
            to="/agriculteurs"
            className="bg-fellah-gradient mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour aux producteurs
          </Link>
        </div>
      </div>
    );
  }

  const profil = agriculteur.profil_agriculteur || {};
  const hydratedArticles = articles.map((art) => ({
    ...art,
    agriculteur: art.agriculteur || agriculteur,
  }));

  const visibleArticles =
    filterType === 'ALL'
      ? hydratedArticles
      : hydratedArticles.filter((a) => a.type === filterType);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/agriculteurs"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 transition hover:text-emerald-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Tous les producteurs vérifiés
      </Link>

      {/* Farm Hero Card */}
      <div className="glass-panel mt-5 overflow-hidden rounded-[2rem]">
        <div className="relative h-44 sm:h-56">
          <img
            src={ASSETS.farmerOrchard}
            alt={profil.nom_exploitation || agriculteur.nom_complet}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/85 via-emerald-950/35 to-transparent" />
        </div>

        <div className="relative px-6 pb-8 sm:px-10">
          <div className="-mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex items-end gap-4">
              <div className="bg-fellah-gradient flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border-4 border-white text-white shadow-xl">
                <Tractor className="h-9 w-9" />
              </div>
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                    {profil.nom_exploitation || agriculteur.nom_complet}
                  </h1>
                  {profil.badge_verifie && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                      <BadgeCheck className="h-4 w-4 text-emerald-600" />
                      Producteur vérifié
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-emerald-800 sm:text-sm">
                  Responsable : {agriculteur.nom_complet}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-emerald-900">
                <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                {[
                  profil.adresse_exploitation,
                  profil.delegation,
                  profil.gouvernorat || agriculteur.gouvernorat,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              {agriculteur.telephone && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1.5 text-slate-700">
                  <Phone className="h-3.5 w-3.5 text-emerald-700" />
                  {agriculteur.telephone}
                </span>
              )}
            </div>
          </div>

          {profil.description && (
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-slate-600">
              {profil.description}
            </p>
          )}

          <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-xs font-medium text-amber-950">
            <Info className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Astuce FellahLink : tous les articles ci-dessous appartiennent à cette même
              exploitation — vous pouvez les combiner librement dans une seule commande !
            </span>
          </div>
        </div>
      </div>

      {/* Articles Section */}
      <div className="mt-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h2 className="text-2xl font-bold text-emerald-950">
          Articles disponibles ({visibleArticles.length})
        </h2>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'ALL', label: 'Tout voir' },
            { id: TYPE_ARTICLE.PRODUIT, label: 'Produits frais' },
            { id: TYPE_ARTICLE.PANIER_SAISONNIER, label: 'Paniers saisonniers' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                filterType === tab.id
                  ? 'bg-emerald-900 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-emerald-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {visibleArticles.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center">
            <Sprout className="mx-auto h-10 w-10 text-emerald-600" />
            <p className="mt-3 text-base font-bold text-slate-900">
              Aucun article actif dans cette catégorie
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleArticles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                onConflictReplace={(art, qty) =>
                  setConflictItem({ article: art, quantite: qty })
                }
              />
            ))}
          </div>
        )}
      </div>

      <SingleFarmerModal
        pendingItem={conflictItem}
        onClose={() => setConflictItem(null)}
      />
    </div>
  );
}
