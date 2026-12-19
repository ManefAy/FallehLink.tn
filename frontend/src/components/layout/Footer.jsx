import { Link } from 'react-router-dom';
import { Leaf, MapPin, ShieldCheck, Sprout } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-emerald-950/10 bg-white/70 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="bg-fellah-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white">
                <Sprout className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold text-emerald-950">
                Fellah<span className="text-amber-600">Link</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              Plateforme numérique tunisienne reliant les agriculteurs locaux vérifiés aux
              consommateurs : suivi des récoltes, paniers saisonniers, livraison par zone et
              assistance IA.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-emerald-800">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5" /> Producteurs vérifiés
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-amber-800">
                <MapPin className="h-3.5 w-3.5" /> 24 gouvernorats
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1">
                <Leaf className="h-3.5 w-3.5" /> Circuit court durable
              </span>
            </div>
          </div>

          <div>
            <h3 className="font-sans text-xs font-bold tracking-wider text-slate-900 uppercase">
              Découvrir
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/catalogue" className="transition hover:text-emerald-800">
                  Catalogue des produits
                </Link>
              </li>
              <li>
                <Link to="/agriculteurs" className="transition hover:text-emerald-800">
                  Agriculteurs vérifiés
                </Link>
              </li>
              <li>
                <Link to="/inscription" className="transition hover:text-emerald-800">
                  Devenir producteur
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-bold tracking-wider text-slate-900 uppercase">
              Espaces dédiés
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/client/panier" className="transition hover:text-emerald-800">
                  Espace Client
                </Link>
              </li>
              <li>
                <Link to="/agriculteur/dashboard" className="transition hover:text-emerald-800">
                  Espace Agriculteur
                </Link>
              </li>
              <li>
                <Link to="/admin/dashboard" className="transition hover:text-emerald-800">
                  Administration
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} FellahLink.tn — Projet SI FSEGS.</p>
          <p>Agriculture tunisienne · Transparence, fraîcheur & innovation</p>
        </div>
      </div>
    </footer>
  );
}
