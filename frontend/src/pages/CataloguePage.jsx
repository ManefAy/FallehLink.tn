import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Package,
  RotateCcw,
  Search,
  Sparkles,
  Sprout,
  Store,
} from 'lucide-react';
import { api } from '../lib/api';
import { GOUVERNORATS_TUNISIE, TYPE_ARTICLE } from '../lib/constants';
import { ArticleCard } from '../components/catalogue/ArticleCard';
import { SingleFarmerModal } from '../components/catalogue/SingleFarmerModal';

export function CataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [categorieId, setCategorieId] = useState(searchParams.get('categorie_id') || '');
  const [gouvernorat, setGouvernorat] = useState(searchParams.get('gouvernorat') || '');
  const [inStock, setInStock] = useState(searchParams.get('in_stock') !== '0');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [categories, setCategories] = useState([]);
  const [articles, setArticles] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [conflictItem, setConflictItem] = useState(null);

  useEffect(() => {
    api.catalogue
      .categories()
      .then((res) => setCategories(res?.data || []))
      .catch(() => setCategories([]));
  }, []);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        q: q.trim() || undefined,
        type: type || undefined,
        categorie_id: categorieId || undefined,
        gouvernorat: gouvernorat || undefined,
        in_stock: inStock ? 1 : undefined,
        page,
        per_page: 12,
      };
      const res = await api.catalogue.articles(params);
      setArticles(res?.data || []);
      setMeta(res?.meta || null);
    } catch (err) {
      setError(
        err?.message || 'Impossible de charger le catalogue pour le moment.'
      );
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, [q, type, categorieId, gouvernorat, inStock, page]);

  useEffect(() => {
    const nextParams = {};
    if (q.trim()) nextParams.q = q.trim();
    if (type) nextParams.type = type;
    if (categorieId) nextParams.categorie_id = categorieId;
    if (gouvernorat) nextParams.gouvernorat = gouvernorat;
    if (!inStock) nextParams.in_stock = '0';
    if (page > 1) nextParams.page = String(page);
    setSearchParams(nextParams, { replace: true });
  }, [q, type, categorieId, gouvernorat, inStock, page, setSearchParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchArticles();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [fetchArticles]);

  function handleReset() {
    setQ('');
    setType('');
    setCategorieId('');
    setGouvernorat('');
    setInStock(true);
    setPage(1);
  }

  const hasFilters = Boolean(q || type || categorieId || gouvernorat || !inStock);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="bg-fellah-gradient relative overflow-hidden rounded-[2rem] p-8 text-white shadow-xl sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-400/20 blur-3xl"
        />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-emerald-100 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          Circuit court tunisien
        </span>
        <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
          Catalogue des Récoltes & Paniers Saisonniers
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-emerald-100/90 sm:text-base">
          Parcourez les produits frais et paniers saisonniers publiés directement par nos
          agriculteurs vérifiés à travers les 24 gouvernorats.
        </p>

        {/* Type quick tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { value: '', label: 'Tous les articles', icon: Store },
            { value: TYPE_ARTICLE.PRODUIT, label: 'Produits frais', icon: Sprout },
            {
              value: TYPE_ARTICLE.PANIER_SAISONNIER,
              label: 'Paniers saisonniers',
              icon: Package,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = type === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => {
                  setType(tab.value);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-white text-emerald-950 shadow-md'
                    : 'bg-white/12 text-white hover:bg-white/20'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-panel mt-6 rounded-3xl p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Rechercher tomates, huile d'olive, panier..."
              className="w-full rounded-2xl border border-emerald-900/12 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {/* Category */}
          <div className="md:col-span-3">
            <select
              value={categorieId}
              onChange={(e) => {
                setCategorieId(e.target.value);
                setPage(1);
              }}
              aria-label="Filtrer par catégorie"
              className="w-full rounded-2xl border border-emerald-900/12 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nom}
                </option>
              ))}
            </select>
          </div>

          {/* Gouvernorat */}
          <div className="md:col-span-3">
            <select
              value={gouvernorat}
              onChange={(e) => {
                setGouvernorat(e.target.value);
                setPage(1);
              }}
              aria-label="Filtrer par gouvernorat"
              className="w-full rounded-2xl border border-emerald-900/12 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">Tous les gouvernorats</option>
              {GOUVERNORATS_TUNISIE.map((gov) => (
                <option key={gov} value={gov}>
                  {gov}
                </option>
              ))}
            </select>
          </div>

          {/* In-stock toggle & Reset */}
          <div className="flex items-center justify-between gap-2 md:col-span-2 md:justify-end">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-emerald-900/12 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 select-none">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => {
                  setInStock(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 rounded accent-emerald-700"
              />
              En stock
            </label>

            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                title="Réinitialiser les filtres"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results count */}
      {!loading && !error && meta && (
        <div className="mt-5 flex items-center justify-between px-1 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-emerald-700" />
            {meta.total} article{meta.total > 1 ? 's' : ''} trouvé{meta.total > 1 ? 's' : ''}
          </span>
          {meta.last_page > 1 && (
            <span>
              Page {meta.current_page} sur {meta.last_page}
            </span>
          )}
        </div>
      )}

      {/* Grid / Loading / Error / Empty */}
      <div className="mt-6">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="glass-panel h-96 animate-pulse rounded-3xl p-5"
              >
                <div className="h-44 rounded-2xl bg-emerald-900/10" />
                <div className="mt-4 h-4 w-1/3 rounded bg-emerald-900/10" />
                <div className="mt-3 h-5 w-3/4 rounded bg-emerald-900/10" />
                <div className="mt-2 h-3 w-full rounded bg-emerald-900/10" />
                <div className="mt-8 h-9 w-full rounded-full bg-emerald-900/10" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="glass-panel rounded-3xl p-10 text-center">
            <p className="text-base font-bold text-rose-800">{error}</p>
            <p className="mt-1.5 text-xs text-slate-600">
              Assurez-vous que le serveur Laravel tourne sur <code>http://127.0.0.1:8000</code> (
              <code>php artisan serve</code>).
            </p>
            <button
              type="button"
              onClick={fetchArticles}
              className="bg-fellah-gradient mt-5 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
            >
              Réessayer
            </button>
          </div>
        ) : articles.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center">
            <Sprout className="mx-auto h-10 w-10 text-emerald-600" />
            <h2 className="mt-3 text-xl font-bold text-slate-900">
              Aucun article ne correspond à vos critères
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Essayez d&apos;élargir le gouvernorat ou de réinitialiser les filtres.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="bg-fellah-gradient mt-5 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
              >
                Afficher tout le catalogue
              </button>
            )}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                onConflictReplace={(art, qty) =>
                  setConflictItem({ article: art, quantite: qty })
                }
              />
            ))}
          </motion.div>
        )}
      </div>

      {/* Pagination */}
      {meta && meta.last_page > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-900/15 bg-white px-4 py-2 text-xs font-bold text-emerald-950 transition hover:bg-emerald-50 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Précédent
          </button>
          <span className="text-xs font-semibold text-slate-700">
            Page {meta.current_page} / {meta.last_page}
          </span>
          <button
            type="button"
            disabled={page >= meta.last_page}
            onClick={() => setPage((p) => p + 1)}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-900/15 bg-white px-4 py-2 text-xs font-bold text-emerald-950 transition hover:bg-emerald-50 disabled:opacity-40"
          >
            Suivant
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      <SingleFarmerModal
        pendingItem={conflictItem}
        onClose={() => setConflictItem(null)}
      />
    </div>
  );
}
