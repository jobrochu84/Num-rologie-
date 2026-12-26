import React, { useMemo, useState } from 'react';
import { ArrowRight, ShieldCheck, AlertTriangle, Ban } from 'lucide-react';
import {
  CYCLE_TIMELINE,
  DAILY_CUE_GRID,
  DailyCueProfile,
} from '../data/profileData';
import {
  addDays,
  computeDayNumerology,
  formatShortFrenchDate,
} from '../utils/numerology';
import { AnnualCueChart } from './AnnualCueChart';

interface ForecastViewProps {
  todayDate: Date;
  birthConstant: number;
  profileName: string;
  onInspectDate: (date: Date) => void;
}

type Horizon = '7' | '14' | '30' | 'annual' | 'cycles' | 'grid';

const ALL_GRID_KEYS: DailyCueProfile['key'][] = [
  '1', '11/2', '3', '4/22', '5', '6', '7', '8', '9',
];

export const ForecastView: React.FC<ForecastViewProps> = ({
  todayDate,
  birthConstant,
  profileName,
  onInspectDate,
}) => {
  const [horizon, setHorizon] = useState<Horizon>('14');
  const [tradingFilterOnly, setTradingFilterOnly] = useState(false);

  const days = useMemo(() => {
    const count = horizon === '7' ? 7 : horizon === '30' ? 30 : 14;
    return Array.from({ length: count }, (_, idx) =>
      computeDayNumerology(addDays(todayDate, idx))
    );
  }, [todayDate, horizon]);

  const displayedDays = useMemo(() => {
    if (!tradingFilterOnly) return days;
    return days.filter((d) => d.effectiveTradingStatus === 'green');
  }, [days, tradingFilterOnly]);

  const currentYear = todayDate.getFullYear();

  const chartPoints = useMemo(() => {
    if (days.length < 2) return '';
    const w = 680;
    const h = 110;
    const padX = 16;
    const padY = 18;
    return days
      .map((d, i) => {
        const x = padX + (i / (days.length - 1)) * (w - padX * 2);
        const y = h - padY - ((d.cue.energyLevel - 1) / 4) * (h - padY * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [days]);

  const statusMeta = (status: 'green' | 'caution' | 'off') => {
    if (status === 'green') {
      return {
        label: 'Feu vert',
        color: 'text-emerald-700 dark:text-[#10B981]',
        icon: <ShieldCheck className="h-3.5 w-3.5 shrink-0" />,
      };
    }
    if (status === 'caution') {
      return {
        label: 'Prudence',
        color: 'text-amber-700 dark:text-[#F59E0B]',
        icon: <AlertTriangle className="h-3.5 w-3.5 shrink-0" />,
      };
    }
    return {
      label: 'OFF',
      color: 'text-red-700 dark:text-[#EF4444]',
      icon: <Ban className="h-3.5 w-3.5 shrink-0" />,
    };
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-zinc-900 dark:text-white">
            Prévisions & cycles
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Visualisez vos prochains jours personnels, votre courbe annuelle 365 jours style Cue Charts, vos fenêtres de trading et votre cycle de 9 ans.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-white/[0.05] w-fit">
          {[
            { id: '7', label: '7 jours' },
            { id: '14', label: '14 jours' },
            { id: '30', label: '30 jours' },
            { id: 'annual', label: 'Graphique annuel' },
            { id: 'cycles', label: '2019–2028' },
            { id: 'grid', label: 'Grille 9 jours' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setHorizon(tab.id as Horizon)}
              className={`min-h-[38px] px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                horizon === tab.id
                  ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {horizon === 'annual' && (
        <AnnualCueChart
          todayDate={todayDate}
          birthConstant={birthConstant}
          profileName={profileName}
          onInspectDate={onInspectDate}
        />
      )}

      {(horizon === '7' || horizon === '14' || horizon === '30') && (
        <>
          <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                  Courbe de rythme des {horizon} prochains jours
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Intensité énergétique symbolique (1 = recul / clôture · 5 = élan / décision)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTradingFilterOnly((v) => !v)}
                className={`min-h-[36px] px-3.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap self-start sm:self-auto ${
                  tradingFilterOnly
                    ? 'bg-[#C9A24D] text-[#0F1115] border-transparent font-semibold'
                    : 'bg-zinc-50 dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/[0.09] hover:border-[#C9A24D]/60'
                }`}
              >
                {tradingFilterOnly ? 'Afficher tous les jours' : 'Jours trading Feu vert'}
              </button>
            </div>

            <div className="w-full overflow-x-auto no-scrollbar">
              <svg
                viewBox="0 0 680 120"
                className="w-full min-w-[520px] h-[130px] overflow-visible"
                role="img"
                aria-label={`Courbe d'énergie sur ${horizon} jours`}
              >
                {[1, 2, 3, 4, 5].map((level) => {
                  const y = 110 - 18 - ((level - 1) / 4) * (110 - 36);
                  return (
                    <line
                      key={level}
                      x1="16"
                      x2="664"
                      y1={y}
                      y2={y}
                      stroke="currentColor"
                      className="text-zinc-200 dark:text-white/[0.08]"
                      strokeWidth="1"
                      strokeDasharray={level === 3 ? '3 3' : undefined}
                    />
                  );
                })}
                <polyline
                  fill="none"
                  stroke="currentColor"
                  className="text-[#8F6D22] dark:text-[#C9A24D]"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartPoints}
                />
                {days.map((d, i) => {
                  const x = 16 + (i / (days.length - 1)) * (680 - 32);
                  const y = 110 - 18 - ((d.cue.energyLevel - 1) / 4) * (110 - 36);
                  const swatch = d.cue.colors[0]?.hex ?? '#C9A24D';
                  const showLabel = days.length <= 14 || i % 3 === 0;
                  return (
                    <g
                      key={d.dateKey}
                      onClick={() => onInspectDate(d.date)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={x}
                        cy={y}
                        r={d.effectiveTradingStatus === 'green' ? 5.5 : 4}
                        fill={swatch}
                        stroke="white"
                        strokeWidth="1.5"
                      />
                      {showLabel && (
                        <text
                          x={x}
                          y={114}
                          textAnchor="middle"
                          className="fill-zinc-500 dark:fill-zinc-400 text-[10px] font-mono tabular-nums"
                        >
                          {d.dayOfMonth}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] divide-y divide-zinc-200/80 dark:divide-white/[0.08] overflow-hidden">
            {displayedDays.length === 0 ? (
              <div className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Aucun jour en « Feu vert » sur cette période (ex. période creuse de fin d’année du 23 décembre au 3 janvier).
              </div>
            ) : (
              displayedDays.map((d, idx) => {
                const st = statusMeta(d.effectiveTradingStatus);
                return (
                  <button
                    key={d.dateKey}
                    type="button"
                    onClick={() => onInspectDate(d.date)}
                    className="w-full text-left px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center gap-4 sm:w-44 shrink-0">
                      <span className="font-display text-2xl font-medium text-[#8F6D22] dark:text-[#C9A24D] w-12 tabular-nums">
                        {d.displayPersonalDay}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                          {d.weekdayShort} {formatShortFrenchDate(d.date)}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">
                          {idx === 0 && !tradingFilterOnly
                            ? 'Aujourd’hui'
                            : idx === 1 && !tradingFilterOnly
                              ? 'Demain'
                              : d.isTuesdayOrThursday
                                ? 'Flux Mar/Jeu'
                                : d.isYearEndHolidayPause
                                  ? 'Pause fêtes'
                                  : `Mois pers. ${d.personalMonth}`}
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {d.cue.shortTitle}
                      </div>
                      <div className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1">
                        Prioriser : {d.cue.idealFor.slice(0, 3).join(', ')} · Éviter : {d.cue.avoid[0]}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <div className="flex items-center gap-1" title={d.cue.colors.map((c) => c.name).join(', ')}>
                        {d.cue.colors.map((c) => (
                          <span
                            key={c.name}
                            className={`h-4 w-4 rounded-full ${c.border ? 'border border-zinc-300 dark:border-zinc-600' : ''}`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>

                      <div className={`inline-flex items-center gap-1 text-xs font-semibold w-20 justify-end ${st.color}`}>
                        {st.icon}
                        <span>{st.label}</span>
                      </div>

                      <ArrowRight className="h-4 w-4 text-zinc-400 hidden sm:block" />
                    </div>
                  </button>
                );
              })
            )}
          </section>
        </>
      )}

      {horizon === 'cycles' && (
        <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
          <div className="p-6 border-b border-zinc-200/80 dark:border-white/[0.08]">
            <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
              Cycles de 9 ans (2019–2028)
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Constante de naissance : 12 + 4 = 16 → 7 · Année personnelle = année civile réduite + 7
            </p>
          </div>

          <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.08]">
            {CYCLE_TIMELINE.map((item) => {
              const isCurrent = item.year === currentYear;
              return (
                <div
                  key={item.year}
                  className={`px-6 py-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-6 ${
                    isCurrent ? 'bg-[#F2EFE8]/90 dark:bg-[#C9A24D]/[0.08]' : ''
                  }`}
                >
                  <div className="flex items-center gap-4 md:w-44 shrink-0">
                    <span className="font-mono text-sm font-semibold text-zinc-900 dark:text-white tabular-nums">
                      {item.year}
                    </span>
                    <span className="font-display text-2xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                      Année {item.personalYear}
                    </span>
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.title}
                      {isCurrent && (
                        <span className="ml-2 text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                          · En cours
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {item.theme}
                    </p>
                  </div>
                  <div className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums md:w-52 md:text-right shrink-0">
                    {item.formula}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {horizon === 'grid' && (
        <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
          <div className="p-6 border-b border-zinc-200/80 dark:border-white/[0.08]">
            <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
              Grille météo complète (profil 11/38 + Bélier)
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Référentiel des 9 vibrations quotidiennes issu du dossier 04 — Grilles pratiques
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-zinc-200/80 dark:border-white/[0.08] text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <th className="py-3 px-5">Jour</th>
                  <th className="py-3 px-4">Couleurs</th>
                  <th className="py-3 px-4">Idéal pour</th>
                  <th className="py-3 px-4">Vigilance</th>
                  <th className="py-3 px-4">À éviter</th>
                  <th className="py-3 px-5 text-right">Trading</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/80 dark:divide-white/[0.08] text-sm">
                {ALL_GRID_KEYS.map((key) => {
                  const row = DAILY_CUE_GRID[key];
                  const st = statusMeta(row.tradingStatus);
                  return (
                    <tr key={key} className="align-top">
                      <td className="py-4 px-5 whitespace-nowrap">
                        <div className="font-display text-lg font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                          {row.label}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">
                          {row.shortTitle}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col gap-1">
                          {row.colors.map((c) => (
                            <span key={c.name} className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                              <span
                                className={`h-3 w-3 rounded-full shrink-0 ${c.border ? 'border border-zinc-300 dark:border-zinc-600' : ''}`}
                                style={{ backgroundColor: c.hex }}
                              />
                              {c.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-[190px]">
                        {row.idealFor.join(', ')}
                      </td>
                      <td className="py-4 px-4 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-[200px]">
                        {row.vigilance}
                      </td>
                      <td className="py-4 px-4 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-[170px]">
                        {row.avoid.join(', ')}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold ${st.color}`}>
                          {st.icon}
                          <span>{st.label}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
