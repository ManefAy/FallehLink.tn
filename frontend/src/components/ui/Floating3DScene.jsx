import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { BadgeCheck, Leaf, Sparkles, Truck } from 'lucide-react';
import { ASSETS } from '../../lib/constants';

export function Floating3DScene() {
  const containerRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 22 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

  function handleMouseMove(e) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="perspective-1000 relative mx-auto w-full max-w-xl py-4"
    >
      {/* Ambient glowing halo behind 3D stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-emerald-500/25 via-teal-400/15 to-amber-400/25 blur-2xl"
      />

      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative rounded-[2.2rem] border border-white/70 bg-white/80 p-3 shadow-2xl shadow-emerald-950/20 backdrop-blur-xl"
      >
        {/* Main Hero Photo Layer */}
        <div className="relative overflow-hidden rounded-[1.75rem]">
          <img
            src={ASSETS.heroHarvest}
            alt="Récolte fraîche tunisienne — huile d'olive, agrumes, grenades et tomates"
            className="h-[370px] w-full object-cover sm:h-[420px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/80 via-emerald-950/20 to-transparent" />

          {/* Bottom overlay inside image */}
          <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/25 px-3 py-1 text-xs font-semibold text-emerald-100 backdrop-blur-md ring-1 ring-white/25">
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-300" />
                Producteur vérifié · Sfax & Cap Bon
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-3 py-1 text-xs font-semibold text-amber-100 backdrop-blur-md ring-1 ring-white/20">
                <Sparkles className="h-3 w-3 text-amber-300" />
                Récolte du jour
              </span>
            </div>
            <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Terroir Tunisien Authentique
            </h2>
            <p className="mt-1 text-xs text-emerald-100/90 sm:text-sm">
              Traçabilité directe de la récolte jusqu&apos;à la livraison par zone.
            </p>
          </div>
        </div>

        {/* True 3D Floating Card #1 — Top Left */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transform: 'translateZ(46px)' }}
          className="glass-panel absolute -left-3 top-6 hidden items-center gap-3 rounded-2xl px-4 py-3 sm:flex"
        >
          <div className="bg-fellah-gradient flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-emerald-800">Revenu équitable</p>
            <p className="text-sm font-extrabold text-slate-900">94 % à l&apos;agriculteur</p>
          </div>
        </motion.div>

        {/* True 3D Floating Card #2 — Bottom Right */}
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          style={{ transform: 'translateZ(54px)' }}
          className="glass-panel absolute -right-3 bottom-24 hidden items-center gap-3 rounded-2xl px-4 py-3 sm:flex"
        >
          <div className="bg-harvest-gradient flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-amber-800">Logistique groupée</p>
            <p className="text-sm font-extrabold text-slate-900">1 commande = 1 ferme</p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
