import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CheckCircle2,
  Leaf,
  Package,
  ShieldCheck,
  Sprout,
  Truck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { api } from '../lib/api';
import { TiltCard } from '../components/ui/TiltCard';

const PILLARS = [
  {
    icon: Sprout,
    title: 'Récoltes & stock en direct',
    description:
      'Chaque agriculteur enregistre ses récoltes et publie uniquement son stock réellement disponible.',
    accent: 'from-emerald-600 to-teal-500',
  },
  {
    icon: Package,
    title: 'Paniers saisonniers',
    description:
      'Des paniers composés par un seul producteur vérifié pour valoriser les récoltes de saison.',
    accent: 'from-amber-500 to-orange-500',
  },
  {
    icon: Truck,
    title: 'Livraison par zone claire',
    description:
      'Frais affichés avant validation, retrait à la ferme ou livraison coordonnée par gouvernorat.',
    accent: 'from-emerald-700 to-lime-600',
  },
  {
    icon: Bot,
    title: 'Assistants IA dédiés',
    description:
      'Assistant d’achat pour les clients et diagnostic foliaire par photo pour les agriculteurs.',
    accent: 'from-teal-600 to-emerald-500',
  },
];

export function HomePage() {
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    api
      .health()
      .then(() => {
        if (active) setApiStatus('online');
      })
      .catch(() => {
        if (active) setApiStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-semibold text-emerald-900 shadow-xs">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Producteurs tunisiens vérifiés
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
                  apiStatus === 'online'
                    ? 'border-emerald-200 bg-white/80 text-emerald-800'
                    : apiStatus === 'offline'
                      ? 'border-amber-200 bg-amber-50/90 text-amber-800'
                      : 'border-slate-200 bg-white/80 text-slate-600'
                }`}
              >
                {apiStatus === 'online' ? (
                  <>
                    <Wifi className="h-3.5 w-3.5 text-emerald-600" />
                    API Laravel connectée
                  </>
                ) : apiStatus === 'offline' ? (
                  <>
                    <WifiOff className="h-3.5 w-3.5 text-amber-600" />
                    API locale hors ligne
                  </>
                ) : (
                  'Vérification API...'
                )}
              </span>
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-emerald-950 sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Du champ tunisien vérifié{' '}
              <span className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-amber-600 bg-clip-text text-transparent">
                directement à votre table.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              FellahLink relie les agriculteurs locaux vérifiés aux consommateurs en toute
              transparence : récoltes fraîches, paniers saisonniers, stock garanti et livraison
              claire par zone.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/catalogue"
                className="bg-fellah-gradient inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:scale-[1.02] hover:brightness-110"
              >
                Explorer le catalogue
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/inscription"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white/85 px-6 py-3.5 text-sm font-semibold text-emerald-950 shadow-xs backdrop-blur-md transition hover:bg-emerald-50"
              >
                Devenir agriculteur partenaire
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />1 commande = 1 agriculteur
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Identité vérifiée par l&apos;admin
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Commission transparente
              </span>
            </div>
          </motion.div>

          {/* Interactive 3D Hero Showcase Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <TiltCard
              maxTilt={8}
              className="glass-dark rounded-[2rem] p-6 text-white shadow-2xl shadow-emerald-950/25 sm:p-8"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-300/25">
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-300" />
                  Producteur vérifié · Nabeul
                </span>
                <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-200">
                  Panier de saison
                </span>
              </div>

              <div className="mt-6 rounded-2xl bg-gradient-to-br from-emerald-500/25 via-teal-500/15 to-amber-400/20 p-5 ring-1 ring-white/15">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-emerald-200/80">Récolte du matin</p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-white">
                      Panier Cap Bon
                    </h2>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md">
                    <Leaf className="h-6 w-6 text-amber-300" />
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-emerald-100/80">
                  Tomates grappes, agrumes bio, huile d&apos;olive extra vierge & herbes fraîches —
                  récoltés et préparés par un seul producteur.
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-black/20 p-2.5">
                    <p className="text-[11px] text-emerald-200/75">Panier</p>
                    <p className="mt-0.5 text-sm font-bold text-white">40,00 TND</p>
                  </div>
                  <div className="rounded-xl bg-black/20 p-2.5">
                    <p className="text-[11px] text-emerald-200/75">Livraison</p>
                    <p className="mt-0.5 text-sm font-bold text-amber-300">5,00 TND</p>
                  </div>
                  <div className="rounded-xl bg-black/20 p-2.5">
                    <p className="text-[11px] text-emerald-200/75">Stock</p>
                    <p className="mt-0.5 text-sm font-bold text-emerald-300">18 dispos</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between text-xs text-emerald-100/80">
                <span>Stock mis à jour en temps réel</span>
                <span className="font-semibold text-amber-300">94 % reversés à l&apos;agriculteur</span>
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </section>

      {/* Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
              >
                <TiltCard maxTilt={5} className="glass-panel h-full rounded-3xl p-6">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md ${pillar.accent}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-emerald-950">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
