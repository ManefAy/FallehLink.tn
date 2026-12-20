import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bot,
  Loader2,
  Send,
  Sparkles,
  Store,
  User,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

const SUGGESTED_QUESTIONS = [
  'Quels paniers saisonniers sont disponibles aujourd’hui ?',
  'Quels sont les agriculteurs vérifiés disponibles ?',
  'Quelles sont les meilleures ventes du moment ?',
  'Quels produits frais sont en stock à Sfax ou Nabeul ?',
];

const INTENTION_LABELS = {
  PRODUITS_DISPONIBLES: 'Produits disponibles',
  AGRICULTEURS_VERIFIES: 'Agriculteurs vérifiés',
  MEILLEURES_VENTES: 'Meilleures ventes',
  PANIERS_SAISONNIERS: 'Paniers saisonniers',
  AUTRE: 'Conseil achat',
};

export function ClientAssistantPage() {
  const { notify } = useToast();
  const [exchanges, setExchanges] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesRef = useRef(null);

  useEffect(() => {
    let active = true;
    api.clientAi
      .historique()
      .then((res) => {
        if (active) {
          const list = Array.isArray(res?.data) ? [...res.data].reverse() : [];
          setExchanges(list);
        }
      })
      .catch(() => {
        if (active) setExchanges([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    // Scroll only the conversation box, not the whole page.
    const box = messagesRef.current;
    if (box) {
      box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
    }
  }, [exchanges, sending]);

  async function askQuestion(text) {
    const clean = text.trim();
    if (!clean || sending) return;
    setSending(true);
    setQuestion('');
    try {
      const res = await api.clientAi.interroger(clean);
      const item = res?.echange || res?.data;
      if (item) {
        setExchanges((prev) => [...prev, item]);
      }
    } catch (err) {
      notify(err?.message || "Impossible d'interroger l'assistant.", 'error');
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    askQuestion(question);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="bg-fellah-gradient rounded-[2rem] p-6 text-white shadow-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md">
              <Bot className="h-6 w-6 text-amber-300" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-100">
                <Sparkles className="h-3 w-3 text-amber-300" />
                IA FastAPI · Espace Client
              </span>
              <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                Assistant d&apos;Achat Intelligent
              </h1>
            </div>
          </div>

          <Link
            to="/catalogue"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/25"
          >
            <Store className="h-3.5 w-3.5" />
            Ouvrir le catalogue
          </Link>
        </div>

        {/* Quick prompts */}
        <div className="mt-5 flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={sending}
              onClick={() => askQuestion(prompt)}
              className="rounded-full bg-white/12 px-3.5 py-1.5 text-left text-xs font-medium text-emerald-50 transition hover:bg-white/25 disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Box */}
      <div className="glass-panel mt-6 flex h-[520px] flex-col overflow-hidden rounded-[2rem]">
        <div ref={messagesRef} className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {loading ? (
            <div className="flex h-full items-center justify-center gap-2 text-sm font-semibold text-emerald-900">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
              Chargement de vos conversations...
            </div>
          ) : exchanges.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Bot className="h-7 w-7" />
              </div>
              <h2 className="mt-3 text-lg font-bold text-slate-900">
                Posez votre première question !
              </h2>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600">
                Demandez les produits frais en stock, les producteurs vérifiés par région, les
                meilleures ventes ou les paniers saisonniers disponibles.
              </p>
            </div>
          ) : (
            exchanges.map((item) => {
              const degraded = item.statut === 'INDISPONIBLE';
              return (
                <div key={item.id} className="space-y-3">
                  {/* User Bubble */}
                  <div className="flex justify-end">
                    <div className="bg-fellah-gradient flex max-w-[82%] items-start gap-2.5 rounded-3xl rounded-tr-md px-4 py-3 text-xs leading-relaxed text-white shadow-sm sm:text-sm">
                      <p className="flex-1">{item.question_client}</p>
                      <User className="mt-0.5 h-4 w-4 shrink-0 text-emerald-200" />
                    </div>
                  </div>

                  {/* AI Bubble */}
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-start"
                  >
                    <div className="max-w-[88%] rounded-3xl rounded-tl-md border border-emerald-900/10 bg-white p-4 shadow-xs">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900">
                          <Bot className="h-3 w-3" />
                          {INTENTION_LABELS[item.intention_detectee] || 'Assistant FellahLink'}
                        </span>
                        {degraded && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                            <AlertTriangle className="h-3 w-3 text-amber-600" />
                            Mode dégradé (FastAPI hors ligne)
                          </span>
                        )}
                      </div>

                      <p className="whitespace-pre-line text-xs leading-relaxed text-slate-700 sm:text-sm">
                        {item.reponse_ia}
                      </p>

                      {degraded && (
                        <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-2.5">
                          <Link
                            to="/catalogue?type=PANIER_SAISONNIER"
                            className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                          >
                            Voir les paniers saisonniers →
                          </Link>
                          <Link
                            to="/agriculteurs"
                            className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-100"
                          >
                            Producteurs vérifiés →
                          </Link>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
              <Loader2 className="h-4 w-4 animate-spin" />
              L&apos;assistant consulte le catalogue FellahLink...
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2.5 border-t border-emerald-950/10 bg-white/90 p-3.5 sm:p-4"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Posez votre question (ex : Quels producteurs d'huile d'olive à Sfax ?)"
            className="flex-1 rounded-full border border-emerald-900/15 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
          />
          <button
            type="submit"
            disabled={!question.trim() || sending}
            className="bg-fellah-gradient inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
            aria-label="Envoyer"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
