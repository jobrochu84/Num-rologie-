import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { GUIDE_SHORTCUTS } from '../data/enrichedData';
import {
  ComputedProfile,
  buildGuideContextSummary,
} from '../utils/profileEngine';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface GuideIaWidgetProps {
  activeProfile: ComputedProfile;
  selectedDate: Date;
  todayDate: Date;
}

const CHAT_STORAGE_KEY = 'boussole_guide_chat_v1';

export const GuideIaWidget: React.FC<GuideIaWidgetProps> = ({
  activeProfile,
  selectedDate,
  todayDate,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem(CHAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isOpen, messages, loading]);

  const contextSummary = useMemo(
    () => buildGuideContextSummary(activeProfile, selectedDate, todayDate),
    [activeProfile, selectedDate, todayDate]
  );

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('fr-CA', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/guide/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-10).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          contextSummary,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        throw new Error(
          data.error || 'Le Guide IA est momentanément indisponible.'
        );
      }

      const aiMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString('fr-CA', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Erreur de connexion avec le Guide IA.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([]);
    setError(null);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <>
      {/* Discreet Floating Brushed-Gold Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Ouvrir le Guide IA personnel"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 min-h-[46px] px-4 rounded-2xl bg-[#C9A24D] text-[#0F1115] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg hover:opacity-95 transition-opacity"
        >
          <Sparkles className="h-4 w-4 shrink-0" strokeWidth={2} />
          <span>Guide IA</span>
        </button>
      )}

      {/* Drawer / Sheet */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-end sm:p-5"
          onClick={() => setIsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:w-[440px] h-[86vh] sm:h-[640px] max-h-[90vh] bg-[#FAF9F6] dark:bg-[#171A21] border border-zinc-200 dark:border-white/[0.10] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-between gap-3 bg-white dark:bg-[#13161C]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-[#C9A24D]/15 text-[#8F6D22] dark:text-[#C9A24D] flex items-center justify-center shrink-0">
                  <Compass className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-medium text-zinc-900 dark:text-white leading-tight truncate">
                    Guide IA · {activeProfile.raw.usageName}
                  </h2>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                    Profil {activeProfile.lifePathDisplay} · Jour {activeProfile.todayNumerology.displayPersonalDay} · {activeProfile.chineseAnimal.name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    title="Réinitialiser la conversation"
                    className="min-h-[34px] px-2.5 rounded-lg text-[11px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] inline-flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Réinitialiser</span>
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Fermer le Guide IA"
                  onClick={() => setIsOpen(false)}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Conversation Stream */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-5 py-4 space-y-4"
            >
              {/* 6 Shortcut Buttons */}
              <div className="space-y-2">
                <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Raccourcis thématiques
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {GUIDE_SHORTCUTS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      disabled={loading}
                      onClick={() => void sendMessage(sc.prompt)}
                      className="text-left text-xs px-3 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#1F232C] text-zinc-800 dark:text-zinc-200 hover:border-[#C9A24D] hover:text-[#8F6D22] dark:hover:text-[#C9A24D] transition-colors disabled:opacity-50"
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>

              {messages.length === 0 && (
                <div className="rounded-2xl bg-[#F2EFE8] dark:bg-[#1F232C] border border-zinc-200/70 dark:border-white/[0.06] p-4 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  Bonjour {activeProfile.raw.usageName}. Je dispose de votre profil complet (Chemin {activeProfile.lifePathDisplay}, {activeProfile.westernSign.name}, {activeProfile.chineseAnimal.name} de {activeProfile.chineseElement}), de votre feuille de route, de vos 7 prochains jours personnels et de vos prochains feux verts Trading. Choisissez un raccourci ou posez votre question.
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#C9A24D] text-[#0F1115] font-medium'
                        : 'bg-white dark:bg-[#1F232C] border border-zinc-200/80 dark:border-white/[0.08] text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-zinc-400 mt-1 px-1 tabular-nums">
                    {msg.timestamp}
                  </span>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#8F6D22] dark:text-[#C9A24D] py-1">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Analyse de votre profil et de vos cycles...</span>
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-700 dark:text-[#EF4444]">
                  {error}
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-3.5 border-t border-zinc-200/80 dark:border-white/[0.08] bg-white dark:bg-[#13161C] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                placeholder="Poser une question au Guide IA..."
                className="flex-1 min-h-[42px] rounded-xl bg-zinc-50 dark:bg-[#1F232C] border border-zinc-200 dark:border-white/[0.10] px-3.5 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Envoyer"
                className="min-h-[42px] min-w-[42px] rounded-xl bg-[#C9A24D] text-[#0F1115] flex items-center justify-center hover:opacity-90 disabled:opacity-40 transition-opacity shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
