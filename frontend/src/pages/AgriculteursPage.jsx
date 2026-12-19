import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  MapPin,
  RotateCcw,
  Search,
  Sprout,
  Tractor,
} from 'lucide-react';
import { api } from '../lib/api';
import { ASSETS, GOUVERNORATS_TUNISIE } from '../lib/constants';
import { TiltCard } from '../components/ui/TiltCard';

export function AgriculteursPage() {
  const [q, setQ] = useState('');
  const [gouvernorat, setGouvernorat] = useState('');
  const [agriculteurs, setAgriculteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFarmers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.catalogue.agriculteurs({
        q: q.trim() || undefined,
        gouvernorat: gouvernorat || undefined,
        per_page: 24,
      });
      setAgriculteurs(res?.data || []);
    } catch (err) {
      setError(err?.message || 'Impossible de charger les producteurs.');
      setAgriculteurs([]);
    } finally {
      setLoading(false);
    }
  }, [q, gouvernorat]);

  useEffect(() => {
    const timer = window.setTimeout(fetchFarmers, 220);
    return () => window.clearTimeout(timer);
  }, [fetchFarmers]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-[2rem] shadow-xl">
        <img
          src={ASSETS.farmerOrchard}
          alt="Exploitations agricoles tunisiennes"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/92 via-emerald-950/80 to-emerald-900/50" />

        <div className="relative z-10 p-8 text-white sm:p-12">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3.5 py-1 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-300/30">
            <BadgeCheck className="h-3.5 w-3.5 text-emerald-300" />
            Exploitations contrôlées par FellahLink
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            Nos Producteurs Tunisiens Vérifiés
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/90 sm:text-base">
            Chaque exploitation référencée ici a présenté ses justificatifs et obtenu le badge
            « Producteur vérifié ». Commandez directement auprès de la ferme de votre choix.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel mt-6 rounded-3xl p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-7">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher par nom d'exploitation ou d'agriculteur..."
              className="w-full rounded-2xl border border-emerald-900/12 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={gouvernorat}
              onChange={(e) => setGouvernorat(e.target.value)}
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

          <div className="flex items-center justify-end md:col-span-1">
            {(q || gouvernorat) && (
              <button
                type="button"
                onClick={() => {
                  setQ('');
                  setGouvernorat('');
                }}
                title="Réinitialiser"
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Directory Grid */}
      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="glass-panel h-64 animate-pulse rounded-3xl p-6">
                <div className="h-12 w-12 rounded-2xl bg-emerald-900/10" />
                <div className="mt-4 h-5 w-2/3 rounded bg-emerald-900/10" />
                <div className="mt-2 h-3 w-1/2 rounded bg-emerald-900/10" />
                <div className="mt-4 h-12 w-full rounded bg-emerald-900/10" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="glass-panel rounded-3xl p-10 text-center">
            <p className="text-base font-bold text-rose-800">{error}</p>
            <button
              type="button"
              onClick={fetchFarmers}
              className="bg-fellah-gradient mt-4 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
            >
              Réessayer
            </button>
          </div>
        ) : agriculteurs.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center">
            <Sprout className="mx-auto h-10 w-10 text-emerald-600" />
            <h2 className="mt-3 text-xl font-bold text-slate-900">
              Aucun producteur vérifié trouvé
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Modifiez votre recherche ou sélectionnez un autre gouvernorat.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {agriculteurs.map((farmer) => {
              const profil = farmer.profil_agriculteur || {};
              return (
                <TiltCard
                  key={farmer.id}
                  maxTilt={5}
                  className="glass-panel flex h-full flex-col rounded-3xl p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="bg-fellah-gradient flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md">
                      <Tractor className="h-6 w-6" />
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                      Producteur vérifié
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-xl font-bold text-emerald-950">
                    {profil.nom_exploitation || farmer.nom_complet}
                  </h2>
                  <p className="mt-0.5 text-xs font-semibold text-emerald-800">
                    Exploitant : {farmer.nom_complet}
                  </p>

                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <MapPin className="h-3.5 w-3.5 text-amber-600" />
                    {[profil.delegation, profil.gouvernorat || farmer.gouvernorat]
                      .filter(Boolean)
                      .join(', ')}
                  </div>

                  <p className="mt-3 line-clamp-3 flex-1 text-xs leading-relaxed text-slate-600">
                    {profil.description ||
                      'Exploitation agricole locale engagée dans la vente directe de produits frais et de saison.'}
                  </p>

                  <div className="mt-5 border-t border-emerald-950/10 pt-4">
                    <Link
                      to={`/agriculteurs/${farmer.id}`}
                      className="inline-flex w-full items-center justify-between rounded-2xl bg-emerald-950/5 px-4 py-2.5 text-xs font-bold text-emerald-950 transition hover:bg-emerald-900 hover:text-white"
                    >
                      <span>Découvrir ses récoltes & paniers</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
