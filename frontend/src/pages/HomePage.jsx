import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CheckCircle2,
  Package,
  ShieldCheck,
  Sparkles,
  Sprout,
  Truck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { api } from '../lib/api';
import { ASSETS, TYPE_ARTICLE } from '../lib/constants';
import { TiltCard } from '../components/ui/TiltCard';
import { Floating3DScene } from '../components/ui/Floating3DScene';
import { ArticleCard } from '../components/catalogue/ArticleCard';
import { SingleFarmerModal } from '../components/catalogue/SingleFarmerModal';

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

const DEMO_FALLBACK_ARTICLES = [
  {
    id: 'demo-1',
    type: TYPE_ARTICLE.PANIER_SAISONNIER,
    nom: 'Panier Terroir Sfaxien',
    description: "1L d'huile d'olive extra vierge Chemlali + 3 kg de tomates de plein champ.",
    prix_unitaire: 40.0,
    unite: 'panier',
    stock_disponible: 25,
    saison: 'Automne',
    agriculteur: {
      nom_complet: 'Hedi Trabelsi',
      gouvernorat: 'Sfax',
      profil_agriculteur: { nom_exploitation: 'Domaine El Zeitouna', gouvernorat: 'Sfax' },
    },
    produits_inclus: [
      { id: 1, nom: "Huile d'olive Chemlali", unite: 'L', quantite_incluse: 1 },
      { id: 2, nom: 'Tomates fraîches', unite: 'kg', quantite_incluse: 3 },
    ],
  },
  {
    id: 'demo-2',
    type: TYPE_ARTICLE.PRODUIT,
    nom: "Huile d'olive extra vierge Chemlali (1L)",
    description: "Première pression à froid issue des oliveraies familiales d'Agareb.",
    prix_unitaire: 22.0,
    unite: 'litre',
    stock_disponible: 120,
    origine_region: 'Sfax',
    est_perissable: false,
    categorie: { nom: "Huile d'olive" },
    agriculteur: {
      nom_complet: 'Hedi Trabelsi',
      gouvernorat: 'Sfax',
      profil_agriculteur: { nom_exploitation: 'Domaine El Zeitouna', gouvernorat: 'Sfax' },
    },
  },
  {
    id: 'demo-3',
    type: TYPE_ARTICLE.PRODUIT,
    nom: 'Oranges Maltaises du Cap Bon',
    description: 'Oranges juteuses cueillies à maturité dans les vergers de Menzel Bouzelfa.',
    prix_unitaire: 4.2,
    unite: 'kg',
    stock_disponible: 150,
    origine_region: 'Nabeul',
    est_perissable: true,
    categorie: { nom: 'Fruits & Agrumes' },
    agriculteur: {
      nom_complet: 'Amira Khelifi',
      gouvernorat: 'Nabeul',
      profil_agriculteur: { nom_exploitation: 'Verger Cap Bon', gouvernorat: 'Nabeul' },
    },
  },
];

export function HomePage() {
  const [apiStatus, setApiStatus] = useState('checking');
  const [featuredArticles, setFeaturedArticles] = useState([]);
  const [conflictItem, setConflictItem] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .health()
      .then(() => {
        if (active) setApiStatus('online');
        return api.catalogue.articles({ per_page: 6, in_stock: 1 });
      })
      .then((res) => {
        if (active && Array.isArray(res?.data)) {
          setFeaturedArticles(res.data);
        }
      })
      .catch(() => {
        if (active) setApiStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const displayedArticles =
    featuredArticles.length > 0 ? featuredArticles.slice(0, 3) : DEMO_FALLBACK_ARTICLES;

  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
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
                    Aperçu démo (API hors ligne)
                  </>
                ) : (
                  'Vérification API...'
                )}
              </span>
            </div>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-emerald-950 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              Du champ tunisien vérifié{' '}
              <span className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-amber-600 bg-clip-text text-transparent">
                directement à votre table.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              FellahLink relie les exploitations agricoles tunisiennes vérifiées aux ménages en
              toute transparence : suivi réel des récoltes, paniers saisonniers et livraison
              coordonnée par gouvernorat.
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
                to="/agriculteurs"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white/85 px-6 py-3.5 text-sm font-semibold text-emerald-950 shadow-xs backdrop-blur-md transition hover:bg-emerald-50"
              >
                Voir les producteurs vérifiés
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />1 commande = 1 agriculteur
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Justificatifs validés par l&apos;admin
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Frais de livraison affichés d&apos;avance
              </span>
            </div>
          </motion.div>

          {/* Interactive Multi-Layer 3D Hero Stage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <Floating3DScene />
          </motion.div>
        </div>
      </section>

      {/* 4 Core Pillars */}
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

      {/* Featured Terroir & Seasonal Boxes */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Sélection du moment
            </span>
            <h2 className="mt-3 text-3xl font-bold text-emerald-950 sm:text-4xl">
              Récoltes fraîches & paniers de saison
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Commandez des produits individuels ou un panier saisonnier complet composé par un
              producteur vérifié de votre région.
            </p>
          </div>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-1.5 self-start rounded-full border border-emerald-900/15 bg-white px-4 py-2.5 text-xs font-bold text-emerald-950 transition hover:bg-emerald-50 sm:self-auto"
          >
            Tout le catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedArticles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              onConflictReplace={(art, qty) =>
                setConflictItem({ article: art, quantite: qty })
              }
            />
          ))}
        </div>
      </section>

      {/* Seasonal Box Spotlight + 3-Step Flow */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-panel overflow-hidden rounded-[2.25rem] p-6 sm:p-10 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <TiltCard maxTilt={6} className="overflow-hidden rounded-3xl shadow-xl">
                <img
                  src={ASSETS.seasonalBox}
                  alt="Panier saisonnier FellahLink"
                  className="h-80 w-full object-cover sm:h-96"
                />
              </TiltCard>
            </div>

            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-semibold text-emerald-800">
                <BadgeCheck className="h-3.5 w-3.5" />
                Confiance & logistique maîtrisée
              </span>
              <h2 className="mt-3 text-3xl font-bold text-emerald-950 sm:text-4xl">
                Pourquoi une commande correspond toujours à un seul agriculteur ?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Pour éviter les coûts d&apos;entrepôt et garantir la fraîcheur du champ à votre
                cuisine, chaque panier client ou panier saisonnier regroupe les récoltes d&apos;une
                seule exploitation vérifiée :
              </p>

              <div className="mt-6 space-y-4">
                {[
                  {
                    step: '01',
                    title: 'Vérification stricte avant toute vente',
                    text: "L'administrateur contrôle l'identité et l'exploitation avant d'activer le badge « Producteur vérifié ».",
                  },
                  {
                    step: '02',
                    title: 'Stock synchronisé aux récoltes réelles',
                    text: 'Chaque commande décrémente automatiquement le stock disponible dans une transaction sécurisée.',
                  },
                  {
                    step: '03',
                    title: 'Frais clairs & rémunération transparente',
                    text: "Choisissez le retrait gratuit à l'exploitation ou la livraison par zone avec frais affichés avant paiement.",
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="flex items-start gap-4 rounded-2xl border border-emerald-900/10 bg-white/80 p-4"
                  >
                    <span className="bg-fellah-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="font-sans text-sm font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Farmer Partner Banner */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] shadow-xl">
          <img
            src={ASSETS.farmerOrchard}
            alt="Vergers et oliveraies en Tunisie"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/92 via-emerald-950/80 to-emerald-900/45" />

          <div className="relative z-10 flex flex-col items-start justify-between gap-6 p-8 text-white sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="rounded-full bg-amber-400/20 px-3.5 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/30">
                Espace Producteur Gratuit
              </span>
              <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
                Vous êtes agriculteur en Tunisie ?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-emerald-100/90">
                Gérez vos récoltes et vos invendus, composez vos paniers saisonniers, suivez vos
                ventes en temps réel et profitez du diagnostic foliaire par IA.
              </p>
            </div>
            <Link
              to="/inscription?role=agriculteur"
              className="bg-harvest-gradient inline-flex shrink-0 items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:scale-[1.02] hover:brightness-110"
            >
              Rejoindre FellahLink
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <SingleFarmerModal
        pendingItem={conflictItem}
        onClose={() => setConflictItem(null)}
      />
    </div>
  );
}
