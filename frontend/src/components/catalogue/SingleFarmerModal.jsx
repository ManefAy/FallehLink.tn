import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Loader2, RefreshCw, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

export function SingleFarmerModal({ pendingItem, onClose, onReplaced }) {
  const { notify } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleReplaceCart() {
    if (!pendingItem) return;
    setLoading(true);
    try {
      await api.panier.vider();
      await api.panier.ajouterArticle({
        article_vendable_id: pendingItem.article.id,
        quantite: pendingItem.quantite || 1,
      });
      notify(
        `Nouveau panier démarré avec « ${pendingItem.article.nom} » !`,
        'success'
      );
      onReplaced?.();
      onClose();
    } catch (err) {
      notify(err?.message || 'Impossible de remplacer le panier.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {pendingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="relative z-10 w-full max-w-md rounded-3xl border border-white/70 bg-white p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Fermer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
              Un seul agriculteur par commande
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Votre panier contient déjà des produits d&apos;une autre exploitation. Sur
              FellahLink, chaque commande est préparée directement par{' '}
              <strong>un seul agriculteur vérifié</strong> pour garantir fraîcheur et livraison
              simple.
            </p>
            <p className="mt-3 rounded-2xl bg-emerald-50/80 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
              Voulez-vous vider votre panier actuel et commencer une nouvelle commande avec{' '}
              <strong>« {pendingItem.article?.nom} »</strong> ?
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="rounded-full border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Garder mon panier actuel
              </button>
              <button
                type="button"
                onClick={handleReplaceCart}
                disabled={loading}
                className="bg-fellah-gradient inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Remplacer le panier
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
