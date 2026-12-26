import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Sparkles, TrendingUp, Wind } from 'lucide-react';
import {
  AnnualDayPoint,
  AnnualSeriesKey,
  computeAnnualCueChart,
} from '../utils/profileEngine';
import { formatFrenchDate } from '../utils/numerology';

interface AnnualCueChartProps {
  todayDate: Date;
  birthConstant: number;
  profileName: string;
  onInspectDate: (date: Date) => void;
}

const SERIES_META: Array<{
  key: AnnualSeriesKey;
  label: string;
  zone: 'up' | 'down';
  color: string;
  description: string;
}> = [
  {
    key: 'prosperite',
    label: 'Prospérité & Travail',
    zone: 'up',
    color: '#10B981',
    description: 'Arbitrage financier, discipline concrète et décisions d’affaires.',
  },
  {
    key: 'ouvertures',
    label: 'Ouvertures & Élan',
    zone: 'up',
    color: '#C9A24D',
    description: 'Initiatives, réseau, visibilité et lancements porteurs.',
  },
  {
    key: 'tension',
    label: 'Tension émotionnelle',
    zone: 'down',
    color: '#F59E0B',
    description: 'Sensibilité nerveuse accrue : ralentir avant de réagir.',
  },
  {
    key: 'changements',
    label: 'Changements brusques',
    zone: 'down',
    color: '#EF4444',
    description: 'Imprévus ou pivots rapides : garder des marges de sécurité.',
  },
  {
    key: 'pression',
    label: 'Pression & délais',
    zone: 'down',
    color: '#A8556B',
    description: 'Charge mentale ou exigences structurelles : prioriser 3 tâches max.',
  },
];

const MONTHS_SHORT = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

export const AnnualCueChart: React.FC<AnnualCueChartProps> = ({
  todayDate,
  birthConstant,
  profileName,
  onInspectDate,
}) => {
  const defaultYear = todayDate.getFullYear();
  const availableYears = [defaultYear, defaultYear + 1, defaultYear + 2];
  const [selectedYear, setSelectedYear] = useState<number>(defaultYear);
  const [visibleSeries, setVisibleSeries] = useState<Record<AnnualSeriesKey, boolean>>({
    prosperite: true,
    ouvertures: true,
    tension: true,
    changements: true,
    pression: true,
  });
  const [inspectedIdx, setInspectedIdx] = useState<number | null>(null);

  const chartData = useMemo(
    () => computeAnnualCueChart(selectedYear, birthConstant, todayDate),
    [selectedYear, birthConstant, todayDate]
  );

  const toggleSeries = (key: AnnualSeriesKey) => {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Always keep at least one curve visible
      if (!Object.values(next).some(Boolean)) return prev;
      return next;
    });
  };

  // SVG dimensions
  const width = 920;
  const height = 310;
  const padL = 36;
  const padR = 18;
  const padT = 22;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const midY = padT + plotH / 2;
  const halfH = plotH / 2;

  const totalPoints = chartData.points.length;

  const xForIndex = (idx: number) =>
    padL + (idx / Math.max(1, totalPoints - 1)) * plotW;

  const yForValue = (val: number) => midY - (val / 100) * (halfH - 8);

  const buildPath = (key: AnnualSeriesKey) => {
    // Sample every 2nd day plus last day for crisp smooth SVG path
    const sampled: AnnualDayPoint[] = [];
    for (let i = 0; i < totalPoints; i += 2) {
      sampled.push(chartData.points[i]);
    }
    if (sampled[sampled.length - 1]?.dayIndex !== totalPoints - 1) {
      sampled.push(chartData.points[totalPoints - 1]);
    }
    return sampled
      .map((pt, i) => {
        const x = xForIndex(pt.dayIndex).toFixed(1);
        const y = yForValue(pt[key]).toFixed(1);
        return `${i === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ');
  };

  const monthMarkers = useMemo(() => {
    const markers: Array<{ label: string; x: number }> = [];
    let lastMonth = -1;
    for (const pt of chartData.points) {
      if (pt.monthIndex !== lastMonth) {
        lastMonth = pt.monthIndex;
        markers.push({
          label: MONTHS_SHORT[pt.monthIndex],
          x: xForIndex(pt.dayIndex),
        });
      }
    }
    return markers;
  }, [chartData.points]);

  const activePoint: AnnualDayPoint =
    inspectedIdx !== null && chartData.points[inspectedIdx]
      ? chartData.points[inspectedIdx]
      : chartData.todayIndex !== null
        ? chartData.points[chartData.todayIndex]
        : chartData.points[0];

  const handleSvgPointer = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clamped = Math.max(padL, Math.min(width - padR, relX));
    const ratio = (clamped - padL) / plotW;
    const idx = Math.round(ratio * (totalPoints - 1));
    setInspectedIdx(idx);
  };

  const todayX =
    chartData.todayIndex !== null ? xForIndex(chartData.todayIndex) : null;

  return (
    <div className="space-y-6">
      {/* Main 365-day Cue Chart card */}
      <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#8F6D22] dark:text-[#C9A24D]">
              Cue Charts · 365 jours · {profileName}
            </div>
            <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
              Courbe annuelle des cycles ({selectedYear})
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Au-dessus de la ligne centrale : élans porteurs · En dessous : zones de vigilance. Cliquez ou glissez sur la courbe pour inspecter une date.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-white/[0.05] w-fit shrink-0">
            {availableYears.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => {
                  setSelectedYear(yr);
                  setInspectedIdx(null);
                }}
                className={`min-h-[36px] px-3.5 text-xs font-mono font-medium rounded-lg transition-colors tabular-nums ${
                  selectedYear === yr
                    ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>

        {/* Clickable legend filters */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {SERIES_META.map((s) => {
            const active = visibleSeries[s.key];
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleSeries(s.key)}
                aria-pressed={active}
                className={`min-h-[34px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-2 transition-all ${
                  active
                    ? 'bg-zinc-50 dark:bg-[#1F232C] border-zinc-300 dark:border-white/15 text-zinc-900 dark:text-zinc-100'
                    : 'bg-transparent border-zinc-200/60 dark:border-white/[0.06] text-zinc-400 dark:text-zinc-500 opacity-65'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: s.color }}
                  aria-hidden="true"
                />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive SVG Chart */}
        <div className="w-full overflow-x-auto no-scrollbar pt-1">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            onMouseMove={handleSvgPointer}
            onClick={handleSvgPointer}
            className="w-full min-w-[680px] h-[280px] sm:h-[310px] select-none cursor-crosshair overflow-visible"
            role="img"
            aria-label={`Graphique annuel des cycles ${selectedYear}`}
          >
            {/* Subtle horizontal reference lines */}
            {[80, 40, -40, -80].map((val) => (
              <line
                key={val}
                x1={padL}
                x2={width - padR}
                y1={yForValue(val)}
                y2={yForValue(val)}
                stroke="currentColor"
                className="text-zinc-200/80 dark:text-white/[0.06]"
                strokeWidth="1"
              />
            ))}

            {/* Month vertical hairlines & labels */}
            {monthMarkers.map((m) => (
              <g key={m.label}>
                <line
                  x1={m.x}
                  x2={m.x}
                  y1={padT}
                  y2={height - padB}
                  stroke="currentColor"
                  className="text-zinc-200/60 dark:text-white/[0.05]"
                  strokeWidth="1"
                />
                <text
                  x={m.x + 6}
                  y={height - 10}
                  className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-mono"
                >
                  {m.label}
                </text>
              </g>
            ))}

            {/* Zone indicators */}
            <text
              x={padL - 6}
              y={padT + 10}
              textAnchor="end"
              className="fill-emerald-700 dark:fill-[#10B981] text-[10px] font-mono"
            >
              +
            </text>
            <text
              x={padL - 6}
              y={midY + 3}
              textAnchor="end"
              className="fill-zinc-400 dark:fill-zinc-500 text-[10px] font-mono"
            >
              0
            </text>
            <text
              x={padL - 6}
              y={height - padB - 4}
              textAnchor="end"
              className="fill-red-700 dark:fill-[#EF4444] text-[10px] font-mono"
            >
              −
            </text>

            {/* Center Baseline (0) */}
            <line
              x1={padL}
              x2={width - padR}
              y1={midY}
              y2={midY}
              stroke="currentColor"
              className="text-zinc-400 dark:text-white/25"
              strokeWidth="1.25"
            />

            {/* Curves */}
            {SERIES_META.map((s) =>
              visibleSeries[s.key] ? (
                <path
                  key={s.key}
                  d={buildPath(s.key)}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.key === 'prosperite' || s.key === 'ouvertures' ? 2.2 : 1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.92}
                />
              ) : null
            )}

            {/* Vertical "Aujourd'hui" line */}
            {todayX !== null && (
              <g>
                <line
                  x1={todayX}
                  x2={todayX}
                  y1={padT - 6}
                  y2={height - padB}
                  stroke="#C9A24D"
                  strokeWidth="1.75"
                  strokeDasharray="4 4"
                />
                <text
                  x={Math.min(width - 78, Math.max(padL + 4, todayX + 5))}
                  y={padT - 8}
                  className="fill-[#8F6D22] dark:fill-[#C9A24D] text-[10px] font-semibold"
                >
                  Aujourd’hui
                </text>
              </g>
            )}

            {/* Inspected cursor line */}
            {activePoint && (
              <g>
                <line
                  x1={xForIndex(activePoint.dayIndex)}
                  x2={xForIndex(activePoint.dayIndex)}
                  y1={padT}
                  y2={height - padB}
                  stroke="currentColor"
                  className="text-zinc-900/40 dark:text-white/40"
                  strokeWidth="1"
                />
                {SERIES_META.map((s) =>
                  visibleSeries[s.key] ? (
                    <circle
                      key={s.key}
                      cx={xForIndex(activePoint.dayIndex)}
                      cy={yForValue(activePoint[s.key])}
                      r="3.8"
                      fill={s.color}
                      stroke="#0F1115"
                      strokeWidth="1.2"
                    />
                  ) : null
                )}
              </g>
            )}
          </svg>
        </div>

        {/* Selected day readout bar */}
        {activePoint && (
          <div className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-[#8F6D22] dark:text-[#C9A24D]" />
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {formatFrenchDate(activePoint.date)}
                </span>
                <span aria-hidden="true">·</span>
                <span>Jour personnel {activePoint.personalDayDisplay}</span>
                <span aria-hidden="true">·</span>
                <span>{activePoint.cueTitle}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] tabular-nums">
                <span className="text-emerald-700 dark:text-[#10B981]">
                  Prospérité +{activePoint.prosperite}
                </span>
                <span className="text-[#8F6D22] dark:text-[#C9A24D]">
                  Ouvertures +{activePoint.ouvertures}
                </span>
                <span className="text-amber-700 dark:text-[#F59E0B]">
                  Tension {activePoint.tension}
                </span>
                <span className="text-red-700 dark:text-[#EF4444]">
                  Changements {activePoint.changements}
                </span>
                <span className="text-rose-700 dark:text-rose-400">
                  Pression {activePoint.pression}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onInspectDate(activePoint.date)}
              className="min-h-[38px] px-4 rounded-xl bg-[#C9A24D] text-[#0F1115] text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity w-fit shrink-0"
            >
              <span>Ouvrir ce jour</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Meilleurs jours à venir */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
            Meilleurs jours à venir ({selectedYear})
          </h3>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Cliquez sur une date pour ouvrir son rapport complet
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Travail & Argent */}
          <div className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-[#10B981]">
              <TrendingUp className="h-4 w-4 shrink-0" />
              <h4 className="text-sm font-semibold">Travail & Argent (3 dates)</h4>
            </div>
            <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.07]">
              {chartData.bestUpcoming.workMoney.map((item) => (
                <button
                  key={item.dateKey}
                  type="button"
                  onClick={() => onInspectDate(item.date)}
                  className="w-full text-left py-3 first:pt-0 last:pb-0 group space-y-1"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-[#8F6D22] dark:group-hover:text-[#C9A24D] transition-colors tabular-nums">
                      {item.label}
                    </span>
                    <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-[#10B981] tabular-nums">
                      J{item.dayDisplay}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.reason}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Ouvertures & Élan */}
          <div className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center gap-2 text-[#8F6D22] dark:text-[#C9A24D]">
              <Sparkles className="h-4 w-4 shrink-0" />
              <h4 className="text-sm font-semibold">Ouvertures & Élan (3 dates)</h4>
            </div>
            <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.07]">
              {chartData.bestUpcoming.openings.map((item) => (
                <button
                  key={item.dateKey}
                  type="button"
                  onClick={() => onInspectDate(item.date)}
                  className="w-full text-left py-3 first:pt-0 last:pb-0 group space-y-1"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-[#8F6D22] dark:group-hover:text-[#C9A24D] transition-colors tabular-nums">
                      {item.label}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                      J{item.dayDisplay}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.reason}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Journées à prendre doucement */}
          <div className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center gap-2 text-amber-700 dark:text-[#F59E0B]">
              <Wind className="h-4 w-4 shrink-0" />
              <h4 className="text-sm font-semibold">À prendre doucement (3 dates)</h4>
            </div>
            <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.07]">
              {chartData.bestUpcoming.takeSlow.map((item) => (
                <button
                  key={item.dateKey}
                  type="button"
                  onClick={() => onInspectDate(item.date)}
                  className="w-full text-left py-3 first:pt-0 last:pb-0 group space-y-1"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-[#8F6D22] dark:group-hover:text-[#C9A24D] transition-colors tabular-nums">
                      {item.label}
                    </span>
                    <span className="font-mono text-xs font-semibold text-amber-700 dark:text-[#F59E0B] tabular-nums">
                      J{item.dayDisplay}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.reason}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
