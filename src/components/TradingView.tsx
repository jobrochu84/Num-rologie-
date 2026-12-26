import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Calendar,
  Check,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import {
  GENERATED_ASSETS,
  TRADING_GUARDRAILS,
  TRADING_WINDOWS,
} from '../data/profileData';
import {
  computeDayNumerology,
  formatFrenchDate,
  getCurrentEstWindow,
} from '../utils/numerology';
import { EditorialImage } from './EditorialImage';

interface TradingViewProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

interface TradingChecklistState {
  newsChecked: boolean;
  holidayChecked: boolean;
  restedCalm: boolean;
  windowChecked: boolean;
  riskFixed: boolean;
  stopLossReady: boolean;
}

const DEFAULT_CHECKLIST: TradingChecklistState = {
  newsChecked: false,
  holidayChecked: false,
  restedCalm: false,
  windowChecked: false,
  riskFixed: false,
  stopLossReady: false,
};

export const TradingView: React.FC<TradingViewProps> = ({
  selectedDate,
  onSelectDate,
}) => {
  const dayData = useMemo(() => computeDayNumerology(selectedDate), [selectedDate]);
  const [estWindow, setEstWindow] = useState(() => getCurrentEstWindow());
  const [capital, setCapital] = useState<string>('10000');
  const [riskPct, setRiskPct] = useState<string>('0.5');
  const [asset, setAsset] = useState<'XAUUSD' | 'NAS100' | 'GBP/USD'>('XAUUSD');

  const checklistStorageKey = `boussole_trading_${dayData.dateKey}`;
  const [checks, setChecks] = useState<TradingChecklistState>(DEFAULT_CHECKLIST);

  useEffect(() => {
    const id = window.setInterval(() => setEstWindow(getCurrentEstWindow()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(checklistStorageKey);
      if (raw) {
        setChecks({ ...DEFAULT_CHECKLIST, ...(JSON.parse(raw) as Partial<TradingChecklistState>) });
      } else {
        setChecks(DEFAULT_CHECKLIST);
      }
    } catch {
      setChecks(DEFAULT_CHECKLIST);
    }
  }, [checklistStorageKey]);

  const toggleCheck = (key: keyof TradingChecklistState) => {
    const next = { ...checks, [key]: !checks[key] };
    setChecks(next);
    try {
      localStorage.setItem(checklistStorageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const maxRiskAmount = useMemo(() => {
    const c = parseFloat(capital);
    const r = parseFloat(riskPct);
    if (!Number.isFinite(c) || !Number.isFinite(r) || c <= 0 || r <= 0) return 0;
    return (c * r) / 100;
  }, [capital, riskPct]);

  const completedChecks = Object.values(checks).filter(Boolean).length;
  const totalChecks = 6;

  const statusUI =
    dayData.effectiveTradingStatus === 'green'
      ? {
          label: 'Feu vert — conditions optimales',
          badgeClass: 'text-emerald-700 dark:text-[#10B981]',
          icon: <ShieldCheck className="h-6 w-6 shrink-0" />,
        }
      : dayData.effectiveTradingStatus === 'caution'
        ? {
            label: 'Prudence — conditions restreintes',
            badgeClass: 'text-amber-700 dark:text-[#F59E0B]',
            icon: <AlertTriangle className="h-6 w-6 shrink-0" />,
          }
        : {
            label: 'OFF strict — graphiques fermés',
            badgeClass: 'text-red-700 dark:text-[#EF4444]',
            icon: <Ban className="h-6 w-6 shrink-0" />,
          };

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-zinc-900 dark:text-white">
            Filtre trading intraday
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            La numérologie ne prédit aucun marché financier : elle sert de filtre de maîtrise psychologique avant toute ouverture de graphique.
          </p>
        </div>

        <label className="relative flex items-center gap-2 min-h-[42px] px-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.09] bg-white dark:bg-[#171A21] text-sm text-zinc-800 dark:text-zinc-200 cursor-pointer w-fit hover:border-[#C9A24D]/60 transition-colors">
          <Calendar className="h-4 w-4 text-[#8F6D22] dark:text-[#C9A24D] shrink-0" />
          <input
            type="date"
            value={dayData.dateKey}
            onChange={(e) => {
              if (e.target.value) {
                const [y, m, d] = e.target.value.split('-').map(Number);
                onSelectDate(new Date(y, m - 1, d));
              }
            }}
            aria-label="Choisir une date de session"
            className="bg-transparent text-sm font-medium focus:outline-none tabular-nums cursor-pointer"
          />
        </label>
      </section>

      <section className="rounded-3xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                {dayData.weekdayLabel} {formatFrenchDate(dayData.date)} · Jour personnel {dayData.displayPersonalDay} ({dayData.cue.shortTitle})
              </div>
              <div className={`flex items-center gap-3 ${statusUI.badgeClass}`}>
                {statusUI.icon}
                <h2 className="font-display text-2xl sm:text-3xl font-medium">
                  {statusUI.label}
                </h2>
              </div>
              <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {dayData.effectiveTradingReason}
              </p>
            </div>

            <div className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Clock className="h-3.5 w-3.5 text-[#8F6D22] dark:text-[#C9A24D]" />
                {estWindow.estTimeDisplay} · {estWindow.label}
              </span>
              <span>Jours de prédilection : Mardi & Jeudi</span>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[200px]">
            <EditorialImage
              src={GENERATED_ASSETS.tradingDesk}
              alt="Bureau minimaliste en chêne clair avec carnet en lin et stylo en laiton"
              className="w-full h-full object-cover"
              fallbackTitle="Discipline intraday"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115]/90 via-[#0F1115]/35 to-transparent flex flex-col justify-end p-6 text-white">
              <div className="text-xs text-white/80">Liste de contrôle du jour</div>
              <div className="font-display text-2xl font-medium tabular-nums mt-0.5 text-[#E5C97B]">
                {completedChecks} / {totalChecks} vérifications
              </div>
              <div className="text-xs text-white/85 mt-1">{estWindow.detail}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 space-y-6">
          <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
            Filtre obligatoire en 3 étapes
          </h2>

          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
              Étape 1 · Calendrier économique & liquidité macro
            </div>
            {[
              {
                key: 'newsChecked' as const,
                text: 'Annonces rouges USD / GBP vérifiées (aucune position 15 min avant et après).',
              },
              {
                key: 'holidayChecked' as const,
                text: 'Pas de congé bancaire US/UK ni de période creuse (23 déc. – 3 janv. = OFF).',
              },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleCheck(item.key)}
                className="w-full min-h-[44px] flex items-start gap-3 text-left py-1.5 group"
              >
                <span
                  className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    checks[item.key]
                      ? 'bg-[#C9A24D] border-transparent text-[#0F1115]'
                      : 'border-zinc-300 dark:border-zinc-600 group-hover:border-[#C9A24D]'
                  }`}
                >
                  {checks[item.key] && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                </span>
                <span className="text-sm text-zinc-700 dark:text-zinc-300 leading-snug">
                  {item.text}
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-2.5 pt-4 border-t border-zinc-200/80 dark:border-white/[0.08]">
            <div className="text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
              Étape 2 · Jour personnel ({dayData.cue.label}) + Mardi/Jeudi
            </div>
            <button
              type="button"
              onClick={() => toggleCheck('restedCalm')}
              className="w-full min-h-[44px] flex items-start gap-3 text-left py-1.5 group"
            >
              <span
                className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                  checks.restedCalm
                    ? 'bg-[#C9A24D] border-transparent text-[#0F1115]'
                    : 'border-zinc-300 dark:border-zinc-600 group-hover:border-[#C9A24D]'
                }`}
              >
                {checks.restedCalm && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
              </span>
              <span className="text-sm text-zinc-700 dark:text-zinc-300 leading-snug">
                Esprit reposé, calme et neutre (aucune impatience Bélier ou envie de rattraper).
              </span>
            </button>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-zinc-200/80 dark:border-white/[0.08]">
            <div className="text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
              Étape 3 · Fenêtre horaire EST & risque fixe
            </div>
            {[
              {
                key: 'windowChecked' as const,
                text: 'Exécution prévue entre 08 h 00 et 11 h 00 EST (éviter 11 h 30 – 13 h 30, arrêt 15 h 00).',
              },
              {
                key: 'riskFixed' as const,
                text: 'Risque strictement fixé entre 0,5 % et 1 % (aucune hausse de lot en Jour 8).',
              },
              {
                key: 'stopLossReady' as const,
                text: 'Stop-loss défini avant l’entrée · Arrêt après 1 gain propre ou 2 pertes.',
              },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleCheck(item.key)}
                className="w-full min-h-[44px] flex items-start gap-3 text-left py-1.5 group"
              >
                <span
                  className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    checks[item.key]
                      ? 'bg-[#C9A24D] border-transparent text-[#0F1115]'
                      : 'border-zinc-300 dark:border-zinc-600 group-hover:border-[#C9A24D]'
                  }`}
                >
                  {checks[item.key] && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                </span>
                <span className="text-sm text-zinc-700 dark:text-zinc-300 leading-snug">
                  {item.text}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-[#F2EFE8] dark:bg-[#1F232C] border border-zinc-200/70 dark:border-white/[0.07] p-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
              Garde-fou de risque
            </h2>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/70 dark:bg-black/25">
              {(['XAUUSD', 'NAS100', 'GBP/USD'] as const).map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setAsset(sym)}
                  className={`flex-1 min-h-[36px] text-xs font-mono font-medium rounded-lg transition-colors ${
                    asset === sym
                      ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                <span>Capital ($)</span>
                <input
                  type="number"
                  min="0"
                  value={capital}
                  onChange={(e) => setCapital(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl bg-white dark:bg-[#171A21] border border-zinc-300/70 dark:border-white/[0.12] px-3 text-sm font-mono tabular-nums text-zinc-900 dark:text-white"
                />
              </label>
              <label className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                <span>Risque (%)</span>
                <select
                  value={riskPct}
                  onChange={(e) => setRiskPct(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl bg-white dark:bg-[#171A21] border border-zinc-300/70 dark:border-white/[0.12] px-3 text-sm font-mono tabular-nums text-zinc-900 dark:text-white"
                >
                  <option value="0.5">0,5 %</option>
                  <option value="0.75">0,75 %</option>
                  <option value="1">1,0 % (max)</option>
                </select>
              </label>
            </div>

            <div className="pt-3 border-t border-zinc-300/70 dark:border-white/[0.09] flex items-baseline justify-between">
              <span className="text-xs text-zinc-600 dark:text-zinc-400">
                Perte max autorisée · {asset}
              </span>
              <span className="font-display text-3xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                {maxRiskAmount.toLocaleString('fr-CA', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{' '}
                $
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
              Fenêtres horaires EST
            </h2>
            <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.08]">
              {TRADING_WINDOWS.map((w) => (
                <div key={w.id} className="py-3 first:pt-0 last:pb-0 space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                      {w.title}
                    </span>
                    <span className="font-mono text-xs text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                      {w.range}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {w.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-8">
        <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white mb-5">
          Garde-fous fixes anti-impulsivité Bélier
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRADING_GUARDRAILS.map((g) => (
            <div key={g.title} className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-1">
              <div className="text-xs text-[#8F6D22] dark:text-[#C9A24D] font-medium">
                {g.title}
              </div>
              <div className="text-sm font-semibold text-zinc-900 dark:text-white">{g.value}</div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{g.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
