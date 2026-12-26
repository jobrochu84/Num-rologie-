import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Ban,
} from 'lucide-react';
import {
  GENERATED_ASSETS,
  IDENTITY_PROFILE,
  SYNCHRONICITIES,
} from '../data/profileData';
import {
  DayNumerologyCalculation,
  addDays,
  computeDayNumerology,
  formatFrenchDate,
  formatShortFrenchDate,
  toDateKey,
} from '../utils/numerology';
import { EditorialImage } from './EditorialImage';
import { ProfileSubTab } from './ProfileView';

interface TodayViewProps {
  selectedDate: Date;
  todayDate: Date;
  onSelectDate: (date: Date) => void;
  onOpenTrading: () => void;
  onOpenForecast: () => void;
  onOpenProfile: (tab: ProfileSubTab) => void;
}

type EveningMood = 'positif' | 'neutre' | 'exigeant';

interface DayJournalState {
  checkedPriorities: Record<string, boolean>;
  note: string;
  synchronicities: string[];
  eveningMood?: EveningMood;
}

function getStorageKey(dateKey: string) {
  return `boussole_journal_${dateKey}`;
}

const EVENING_MOOD_OPTIONS: Array<{
  id: EveningMood;
  label: string;
  activeClass: string;
}> = [
  {
    id: 'positif',
    label: 'Positif',
    activeClass: 'bg-[#10B981] text-[#0F1115] border-transparent font-semibold',
  },
  {
    id: 'neutre',
    label: 'Neutre',
    activeClass: 'bg-[#C9A24D] text-[#0F1115] border-transparent font-semibold',
  },
  {
    id: 'exigeant',
    label: 'Exigeant',
    activeClass: 'bg-[#F59E0B] text-[#0F1115] border-transparent font-semibold',
  },
];

export const TodayView: React.FC<TodayViewProps> = ({
  selectedDate,
  todayDate,
  onSelectDate,
  onOpenTrading,
  onOpenForecast,
  onOpenProfile,
}) => {
  const dayData: DayNumerologyCalculation = useMemo(
    () => computeDayNumerology(selectedDate),
    [selectedDate]
  );

  const tomorrowDate = useMemo(() => addDays(selectedDate, 1), [selectedDate]);
  const tomorrowData = useMemo(() => computeDayNumerology(tomorrowDate), [tomorrowDate]);

  const todayKey = useMemo(() => toDateKey(todayDate), [todayDate]);
  const yesterdayKey = useMemo(() => toDateKey(addDays(todayDate, -1)), [todayDate]);
  const tomorrowOfTodayKey = useMemo(() => toDateKey(addDays(todayDate, 1)), [todayDate]);

  const weekDays = useMemo(() => {
    const start = addDays(selectedDate, -2);
    return Array.from({ length: 7 }, (_, i) => computeDayNumerology(addDays(start, i)));
  }, [selectedDate]);

  const [journal, setJournal] = useState<DayJournalState>({
    checkedPriorities: {},
    note: '',
    synchronicities: [],
    eveningMood: undefined,
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(getStorageKey(dayData.dateKey));
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DayJournalState>;
        setJournal({
          checkedPriorities: parsed.checkedPriorities ?? {},
          note: parsed.note ?? '',
          synchronicities: parsed.synchronicities ?? [],
          eveningMood: parsed.eveningMood,
        });
      } else {
        setJournal({
          checkedPriorities: {},
          note: '',
          synchronicities: [],
          eveningMood: undefined,
        });
      }
    } catch {
      setJournal({
        checkedPriorities: {},
        note: '',
        synchronicities: [],
        eveningMood: undefined,
      });
    }
  }, [dayData.dateKey]);

  const saveJournal = (next: DayJournalState) => {
    setJournal(next);
    try {
      localStorage.setItem(getStorageKey(dayData.dateKey), JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const togglePriority = (idx: number) => {
    const k = String(idx);
    saveJournal({
      ...journal,
      checkedPriorities: {
        ...journal.checkedPriorities,
        [k]: !journal.checkedPriorities[k],
      },
    });
  };

  const toggleSynchronicity = (code: string) => {
    const exists = journal.synchronicities.includes(code);
    const nextList = exists
      ? journal.synchronicities.filter((c) => c !== code)
      : [...journal.synchronicities, code];
    saveJournal({ ...journal, synchronicities: nextList });
  };

  const toggleEveningMood = (mood: EveningMood) => {
    saveJournal({
      ...journal,
      eveningMood: journal.eveningMood === mood ? undefined : mood,
    });
  };

  const completedCount = dayData.cue.defaultPriorities.filter(
    (_, idx) => journal.checkedPriorities[String(idx)]
  ).length;

  const relativeLabel =
    dayData.dateKey === todayKey
      ? 'Aujourd’hui'
      : dayData.dateKey === yesterdayKey
        ? 'Hier'
        : dayData.dateKey === tomorrowOfTodayKey
          ? 'Demain'
          : dayData.weekdayLabel;

  const tradingStatusDisplay =
    dayData.effectiveTradingStatus === 'green'
      ? {
          text: 'Feu vert trading',
          className: 'text-emerald-700 dark:text-[#10B981]',
          icon: <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.8} />,
        }
      : dayData.effectiveTradingStatus === 'caution'
        ? {
            text: 'Trading : prudence',
            className: 'text-amber-700 dark:text-[#F59E0B]',
            icon: <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.8} />,
          }
        : {
            text: 'Trading : OFF',
            className: 'text-red-700 dark:text-[#EF4444]',
            icon: <Ban className="h-4 w-4 shrink-0" strokeWidth={1.8} />,
          };

  return (
    <div className="space-y-8">
      {/* Top Day Switcher & Horizontal Cue Scroller */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-white/[0.05] w-fit">
            <button
              type="button"
              onClick={() => onSelectDate(addDays(todayDate, -1))}
              className={`min-h-[38px] px-3.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                dayData.dateKey === yesterdayKey
                  ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              Hier
            </button>
            <button
              type="button"
              onClick={() => onSelectDate(todayDate)}
              className={`min-h-[38px] px-3.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                dayData.dateKey === todayKey
                  ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              Aujourd’hui
            </button>
            <button
              type="button"
              onClick={() => onSelectDate(addDays(todayDate, 1))}
              className={`min-h-[38px] px-3.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                dayData.dateKey === tomorrowOfTodayKey
                  ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              Demain
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Jour précédent"
              onClick={() => onSelectDate(addDays(selectedDate, -1))}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.09] bg-white dark:bg-[#171A21] text-zinc-700 dark:text-zinc-300 hover:border-[#C9A24D]/60 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <label className="relative flex items-center gap-2 min-h-[40px] px-3 rounded-lg border border-zinc-200 dark:border-white/[0.09] bg-white dark:bg-[#171A21] text-sm text-zinc-700 dark:text-zinc-200 cursor-pointer hover:border-[#C9A24D]/60 transition-colors">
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
                aria-label="Choisir une date"
                className="bg-transparent text-sm font-medium focus:outline-none tabular-nums cursor-pointer"
              />
            </label>
            <button
              type="button"
              aria-label="Jour suivant"
              onClick={() => onSelectDate(addDays(selectedDate, 1))}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.09] bg-white dark:bg-[#171A21] text-zinc-700 dark:text-zinc-300 hover:border-[#C9A24D]/60 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 7-Day Horizontal Cue Date Scroller */}
        <div className="grid grid-cols-7 gap-2 overflow-x-auto no-scrollbar pb-1">
          {weekDays.map((d) => {
            const isActive = d.dateKey === dayData.dateKey;
            const isToday = d.dateKey === todayKey;
            const primarySwatch = d.cue.colors[0]?.hex ?? '#C9A24D';
            return (
              <button
                key={d.dateKey}
                type="button"
                onClick={() => onSelectDate(d.date)}
                className={`min-h-[68px] flex flex-col items-center justify-center gap-1 rounded-2xl border transition-all px-1 py-2 ${
                  isActive
                    ? 'bg-[#C9A24D] text-[#0F1115] border-transparent'
                    : 'bg-white dark:bg-[#171A21] text-zinc-700 dark:text-zinc-300 border-zinc-200/80 dark:border-white/[0.08] hover:border-[#C9A24D]/60'
                }`}
              >
                <span
                  className={`text-[11px] font-medium ${
                    isActive
                      ? 'text-[#0F1115]/75'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {d.weekdayShort}
                </span>
                <span className="text-base font-semibold tabular-nums leading-none">
                  {d.dayOfMonth}
                </span>
                <span
                  className={`text-[11px] tabular-nums flex items-center gap-1 ${
                    isActive
                      ? 'text-[#0F1115]/90 font-semibold'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: isActive ? '#0F1115' : primarySwatch }}
                    aria-hidden="true"
                  />
                  J{d.displayPersonalDay.split('/')[0]}
                </span>
                {isToday && !isActive && (
                  <span className="sr-only">Aujourd’hui</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Dominant Hero Split Card (Cue Style) */}
      <section className="rounded-3xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <span className="text-[#8F6D22] dark:text-[#C9A24D] font-semibold">
                  {relativeLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {dayData.weekdayLabel} {formatFrenchDate(dayData.date)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{IDENTITY_PROFILE.usageName}</span>
              </div>

              <div className="flex items-baseline gap-4">
                <span className="font-display text-5xl sm:text-6xl font-medium tracking-tight text-[#8F6D22] dark:text-[#C9A24D] tabular-nums leading-none">
                  {dayData.displayPersonalDay}
                </span>
                <div className="space-y-1">
                  <h1 className="font-display text-2xl sm:text-3xl font-medium text-zinc-900 dark:text-white leading-tight">
                    {dayData.cue.shortTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
                    {dayData.cue.subtitle}
                  </p>
                </div>
              </div>

              <p className="text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300 max-w-2xl">
                {dayData.cue.ritual}
              </p>
            </div>

            <div className="pt-5 border-t border-zinc-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  Calcul du jour personnel
                </div>
                <div className="font-mono text-xs sm:text-[13px] text-zinc-800 dark:text-zinc-200 tabular-nums">
                  Année {dayData.personalYear} ({dayData.yearReduced}+{dayData.birthConstant}) · Mois{' '}
                  {dayData.personalMonth} ({dayData.personalYear}+{dayData.monthNumber}) · Jour{' '}
                  {dayData.displayPersonalDay} ({dayData.personalMonth}+{dayData.dayOfMonth})
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenTrading}
                className={`inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 hover:underline ${tradingStatusDisplay.className}`}
              >
                {tradingStatusDisplay.icon}
                <span>{tradingStatusDisplay.text}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full">
            <EditorialImage
              src={GENERATED_ASSETS.heroCelestial}
              alt="Sphère de quartz dépoli et astrolabe en laiton mat sur pierre claire"
              className="w-full h-full object-cover"
              fallbackTitle={`Jour personnel ${dayData.displayPersonalDay}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115]/90 via-[#0F1115]/35 to-transparent flex flex-col justify-end p-6 text-white">
              <div className="text-xs text-white/80 mb-1">
                Énergie du jour · {dayData.cue.energyLevel} / 5
              </div>
              <div
                className="flex items-center gap-1.5 mb-3"
                aria-label={`Intensité ${dayData.cue.energyLevel} sur 5`}
              >
                {[1, 2, 3, 4, 5].map((level) => (
                  <span
                    key={level}
                    className={`h-1.5 flex-1 rounded-full ${
                      level <= dayData.cue.energyLevel ? 'bg-[#C9A24D]' : 'bg-white/25'
                    }`}
                  />
                ))}
              </div>
              <div className="text-xs text-white/80">Repères numériques du jour</div>
              <div className="font-mono text-sm font-medium tabular-nums tracking-wide mt-0.5 text-[#E5C97B]">
                {dayData.cue.luckyNumbers.join(' · ')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Colors & Quick Astro / Trading Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
              Couleurs favorables
            </h2>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {dayData.cue.label} · profil 11/38 + Bélier
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {dayData.cue.colors.map((swatch) => (
              <div key={swatch.name} className="flex items-start gap-3 py-2">
                <span
                  className={`h-11 w-11 rounded-full shrink-0 ${
                    swatch.border ? 'border border-zinc-300 dark:border-zinc-600' : ''
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {swatch.name}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 leading-snug mt-0.5">
                    {swatch.usage}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                Climat astral
              </h2>
              <button
                type="button"
                onClick={() => onOpenProfile('astrology')}
                className="text-xs font-medium text-[#8F6D22] dark:text-[#C9A24D] hover:underline whitespace-nowrap"
              >
                Voir le thème
              </button>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Soleil Bélier · Lune Vierge · Ascendant Sagittaire · Rat de Bois
            </p>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 pt-1">
              {dayData.cue.astroNote}
            </p>
          </div>

          <div className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
            <span>Chemin 11/38 · Expression 16/7</span>
            <span>
              Année {dayData.year} : {dayData.personalYear}
            </span>
          </div>
        </div>
      </section>

      {/* Core Cue 3-Column Action Guidance */}
      <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:divide-x divide-zinc-200/80 dark:divide-white/[0.08]">
          {/* Prioriser */}
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                À prioriser
              </h2>
              <span className="text-xs text-[#8F6D22] dark:text-[#C9A24D] font-mono tabular-nums">
                {completedCount}/{dayData.cue.defaultPriorities.length}
              </span>
            </div>

            <div className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Idéal pour : {dayData.cue.idealFor.join(' · ')}
            </div>

            <ul className="space-y-2.5 pt-1">
              {dayData.cue.defaultPriorities.map((item, idx) => {
                const checked = !!journal.checkedPriorities[String(idx)];
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => togglePriority(idx)}
                      className="w-full min-h-[44px] flex items-start gap-3 text-left py-1.5 group"
                    >
                      <span
                        className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#C9A24D] border-transparent text-[#0F1115]'
                            : 'border-zinc-300 dark:border-zinc-600 group-hover:border-[#C9A24D]'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                      </span>
                      <span
                        className={`text-sm leading-snug ${
                          checked
                            ? 'line-through text-zinc-400 dark:text-zinc-500'
                            : 'text-zinc-800 dark:text-zinc-200'
                        }`}
                      >
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Vigilance */}
          <div className="space-y-4 md:pl-8">
            <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
              Vigilance mentale
            </h2>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {dayData.cue.vigilance}
            </p>
            <div className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-1.5">
              <div className="text-xs font-medium text-[#8F6D22] dark:text-[#C9A24D]">
                Filtre trading du jour
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {dayData.effectiveTradingReason}
              </p>
            </div>
          </div>

          {/* À éviter */}
          <div className="space-y-4 md:pl-8">
            <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
              À éviter
            </h2>
            <ul className="space-y-3">
              {dayData.cue.avoid.map((avoidItem) => (
                <li
                  key={avoidItem}
                  className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 pb-3 border-b border-zinc-100 dark:border-white/[0.06] last:border-0 last:pb-0"
                >
                  {avoidItem}
                </li>
              ))}
            </ul>
            <div className="pt-2 text-xs text-zinc-500 dark:text-zinc-400">
              Règle du soir : {dayData.cue.prepTomorrow}
            </div>
          </div>
        </div>
      </section>

      {/* Tomorrow Evening Preview & Bilan du soir + Synchronicities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-[#F2EFE8] dark:bg-[#1F232C] border border-zinc-200/70 dark:border-white/[0.07] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#8F6D22] dark:text-[#C9A24D]">
                <Clock className="h-3.5 w-3.5" />
                Aperçu du lendemain
              </span>
              <span className="tabular-nums">
                {tomorrowData.weekdayShort} {formatShortFrenchDate(tomorrowData.date)}
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                {tomorrowData.displayPersonalDay}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                  {tomorrowData.cue.shortTitle}
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Couleurs : {tomorrowData.cue.colors.map((c) => c.name).join(', ')}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
              <p>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Prioriser :</span>{' '}
                {tomorrowData.cue.idealFor.slice(0, 3).join(', ')}.
              </p>
              <p>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Attention :</span>{' '}
                {tomorrowData.cue.avoid.join(', ')}.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-zinc-300/70 dark:border-white/[0.09]">
            <button
              type="button"
              onClick={() => onSelectDate(tomorrowDate)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8F6D22] dark:text-[#C9A24D] hover:underline"
            >
              <span>Ouvrir le rapport de demain</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenForecast}
              className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            >
              Prochains jours
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
              Bilan du soir, synchronicités & note
            </h2>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Enregistré localement
            </span>
          </div>

          {/* 1-click Bilan du soir */}
          <div className="space-y-2 pb-4 border-b border-zinc-200/80 dark:border-white/[0.08]">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Bilan du soir en un clic
              </span>
              {journal.eveningMood && (
                <span className="text-xs font-medium text-[#8F6D22] dark:text-[#C9A24D]">
                  Ressenti enregistré : {EVENING_MOOD_OPTIONS.find((o) => o.id === journal.eveningMood)?.label}
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {EVENING_MOOD_OPTIONS.map((opt) => {
                const active = journal.eveningMood === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleEveningMood(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? opt.activeClass
                        : 'bg-zinc-50 dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/[0.08] hover:border-[#C9A24D]/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Synchronicities */}
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Synchronicités observées
            </div>
            <div className="flex flex-wrap gap-2">
              {SYNCHRONICITIES.map((sync) => {
                const selected = journal.synchronicities.includes(sync.code);
                return (
                  <button
                    key={sync.code}
                    type="button"
                    onClick={() => toggleSynchronicity(sync.code)}
                    className={`min-h-[38px] px-3 text-xs font-mono font-medium rounded-lg border transition-colors tabular-nums ${
                      selected
                        ? 'bg-[#C9A24D] text-[#0F1115] border-transparent font-semibold'
                        : 'bg-zinc-50 dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/[0.08] hover:border-[#C9A24D]/60'
                    }`}
                  >
                    {sync.code}
                  </button>
                );
              })}
            </div>

            {journal.synchronicities.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-white/[0.06]">
                {journal.synchronicities.map((code) => {
                  const info = SYNCHRONICITIES.find((s) => s.code === code);
                  if (!info) return null;
                  return (
                    <p key={code} className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      <span className="font-mono font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                        {info.code}
                      </span>{' '}
                      — {info.title} : {info.action}
                    </p>
                  );
                })}
              </div>
            )}
          </div>

          <textarea
            value={journal.note}
            onChange={(e) => saveJournal({ ...journal, note: e.target.value })}
            rows={3}
            placeholder="Note de recul, ressenti, décision importante ou intention pour demain..."
            className="w-full rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.09] px-4 py-3 text-sm text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 resize-none"
          />
        </div>
      </section>
    </div>
  );
};
