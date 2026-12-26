import React, { useEffect, useMemo, useState } from 'react';
import {
  CHINESE_ANIMALS,
  ChineseAnimalInfo,
  WESTERN_SIGNS,
  WesternSignInfo,
} from '../data/enrichedData';
import {
  ComputedProfile,
  getChineseAnimalByYear,
  getWesternSignByDate,
} from '../utils/profileEngine';

interface AstroWheelsProps {
  activeProfile: ComputedProfile;
  todayDate: Date;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeAnnularSector(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number
) {
  const p1 = polarToCartesian(cx, cy, outerR, startDeg);
  const p2 = polarToCartesian(cx, cy, outerR, endDeg);
  const p3 = polarToCartesian(cx, cy, innerR, endDeg);
  const p4 = polarToCartesian(cx, cy, innerR, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export const AstroWheels: React.FC<AstroWheelsProps> = ({
  activeProfile,
  todayDate,
}) => {
  const [selectedChineseId, setSelectedChineseId] = useState<string>(
    activeProfile.chineseAnimal.id
  );
  const [selectedWesternId, setSelectedWesternId] = useState<string>(
    activeProfile.westernSign.id
  );

  // Sync wheel selection when active profile switches
  useEffect(() => {
    setSelectedChineseId(activeProfile.chineseAnimal.id);
    setSelectedWesternId(activeProfile.westernSign.id);
  }, [activeProfile.raw.id, activeProfile.chineseAnimal.id, activeProfile.westernSign.id]);

  const currentYear = todayDate.getFullYear();
  const currentYearAnimal = useMemo(
    () => getChineseAnimalByYear(currentYear),
    [currentYear]
  );

  const currentSeasonSign = useMemo(
    () => getWesternSignByDate(todayDate.getMonth() + 1, todayDate.getDate()),
    [todayDate]
  );

  const selectedAnimal: ChineseAnimalInfo =
    CHINESE_ANIMALS.find((a) => a.id === selectedChineseId) ??
    activeProfile.chineseAnimal;

  const selectedWestern: WesternSignInfo =
    WESTERN_SIGNS.find((s) => s.id === selectedWesternId) ??
    activeProfile.westernSign;

  const getChineseRole = (animal: ChineseAnimalInfo) => {
    const mine = activeProfile.chineseAnimal;
    if (animal.id === mine.id) {
      return {
        label: `Ton signe · ${mine.name} de ${activeProfile.chineseElement} (${activeProfile.birthYear})`,
        tone: 'text-[#8F6D22] dark:text-[#C9A24D]',
      };
    }
    if (mine.secretAlly === animal.id) {
      return {
        label: 'Allié secret (Liu He) · Soutien discret et durable',
        tone: 'text-emerald-700 dark:text-[#10B981]',
      };
    }
    if (mine.trineAllies.includes(animal.id)) {
      return {
        label: 'Allié de triangle (San He) · Harmonie d’action',
        tone: 'text-emerald-700 dark:text-[#10B981]',
      };
    }
    if (mine.clash === animal.id) {
      return {
        label: 'Clash frontal (180°) · Zone de vigilance & ajustement',
        tone: 'text-red-700 dark:text-[#EF4444]',
      };
    }
    return {
      label: 'Relation neutre · Adaptable selon le contexte',
      tone: 'text-zinc-600 dark:text-zinc-400',
    };
  };

  const getWesternRole = (sign: WesternSignInfo) => {
    const mine = activeProfile.westernSign;
    if (sign.id === mine.id) {
      return {
        label: `Ton signe solaire · ${mine.name} (${mine.element} ${mine.modality})`,
        tone: 'text-[#8F6D22] dark:text-[#C9A24D]',
      };
    }
    if (mine.friendsIds.includes(sign.id)) {
      return {
        label: `Saison amie · Même élément (${mine.element})`,
        tone: 'text-emerald-700 dark:text-[#10B981]',
      };
    }
    if (mine.oppositeId === sign.id) {
      return {
        label: 'Saison opposée (180°) · Polarité complémentaire & vigilance',
        tone: 'text-amber-700 dark:text-[#F59E0B]',
      };
    }
    return {
      label: `Élément ${sign.element} · Modalité ${sign.modality}`,
      tone: 'text-zinc-600 dark:text-zinc-400',
    };
  };

  const chineseRole = getChineseRole(selectedAnimal);
  const westernRole = getWesternRole(selectedWestern);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 1. ROUE CHINOISE */}
      <div className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 flex flex-col justify-between gap-5">
        <div className="space-y-1">
          <div className="text-xs font-medium text-[#8F6D22] dark:text-[#C9A24D]">
            Roue interactive · Astrologie chinoise
          </div>
          <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
            Les 12 animaux chinois
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Cliquez sur un animal pour voir son rôle face à votre signe ({activeProfile.chineseAnimal.name} de {activeProfile.chineseElement}).
          </p>
        </div>

        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 340 340"
            className="w-full max-w-[300px] h-auto select-none"
            role="img"
            aria-label="Roue interactive des 12 animaux chinois"
          >
            {CHINESE_ANIMALS.map((animal, idx) => {
              const startDeg = idx * 30 - 15;
              const endDeg = startDeg + 30;
              const midDeg = idx * 30;
              const isMine = animal.id === activeProfile.chineseAnimal.id;
              const isAlly =
                activeProfile.chineseAnimal.secretAlly === animal.id ||
                activeProfile.chineseAnimal.trineAllies.includes(animal.id);
              const isClash = activeProfile.chineseAnimal.clash === animal.id;
              const isSelected = animal.id === selectedAnimal.id;
              const isCurrentYr = animal.id === currentYearAnimal.id;

              const labelPos = polarToCartesian(170, 170, 118, midDeg);
              const outerDot = polarToCartesian(170, 170, 156, midDeg);

              let fillClass = 'fill-zinc-100 dark:fill-white/[0.04]';
              if (isMine) fillClass = 'fill-[#C9A24D]';
              else if (isAlly) fillClass = 'fill-emerald-500/20 dark:fill-[#10B981]/20';
              else if (isClash) fillClass = 'fill-red-500/20 dark:fill-[#EF4444]/20';

              return (
                <g
                  key={animal.id}
                  onClick={() => setSelectedChineseId(animal.id)}
                  className="cursor-pointer transition-opacity hover:opacity-90"
                >
                  <path
                    d={describeAnnularSector(170, 170, 68, 148, startDeg + 0.8, endDeg - 0.8)}
                    className={`${fillClass} ${
                      isSelected
                        ? 'stroke-[#8F6D22] dark:stroke-[#E5C97B]'
                        : 'stroke-zinc-300/70 dark:stroke-white/[0.10]'
                    }`}
                    strokeWidth={isSelected ? 2.2 : 1}
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y + 3}
                    textAnchor="middle"
                    className={`text-[10px] font-medium pointer-events-none ${
                      isMine
                        ? 'fill-[#0F1115] font-semibold'
                        : 'fill-zinc-800 dark:fill-zinc-200'
                    }`}
                  >
                    {animal.name}
                  </text>
                  {isCurrentYr && (
                    <circle
                      cx={outerDot.x}
                      cy={outerDot.y}
                      r="3.5"
                      className="fill-[#EF4444] dark:fill-[#F59E0B]"
                    >
                      <title>Année en cours ({currentYear})</title>
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Center hub */}
            <circle
              cx="170"
              cy="170"
              r="60"
              className="fill-[#FAF9F6] dark:fill-[#0F1115] stroke-zinc-200 dark:stroke-white/10"
              strokeWidth="1"
            />
            <text
              x="170"
              y="163"
              textAnchor="middle"
              className="fill-[#8F6D22] dark:fill-[#C9A24D] text-[13px] font-display font-medium"
            >
              {activeProfile.chineseAnimal.name}
            </text>
            <text
              x="170"
              y="179"
              textAnchor="middle"
              className="fill-zinc-500 dark:fill-zinc-400 text-[10px] font-mono tabular-nums"
            >
              {activeProfile.chineseElement} · {activeProfile.birthYear}
            </text>
          </svg>

          {/* Compact Legend */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C9A24D]" />
              Ton signe
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]/60" />
              Alliés
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]/60" />
              Clash
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
              Année {currentYear} ({currentYearAnimal.name})
            </span>
          </div>
        </div>

        {/* Selected animal readout */}
        <div className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                {selectedAnimal.name}
                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 ml-2">
                  ({selectedAnimal.branch} · {selectedAnimal.elementBase})
                </span>
              </h3>
              {selectedAnimal.id === currentYearAnimal.id && (
                <span className="text-xs font-semibold text-amber-700 dark:text-[#F59E0B]">
                  Année en cours · {currentYear}
                </span>
              )}
            </div>
            <div className={`text-xs font-semibold ${chineseRole.tone}`}>
              {chineseRole.label}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pt-0.5">
              {selectedAnimal.traits}
            </p>
          </div>

          <div className="pt-3 border-t border-zinc-200/70 dark:border-white/[0.06] space-y-1.5 text-xs">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-zinc-500 dark:text-zinc-400">Années favorables</span>
              <span className="font-mono font-medium text-emerald-700 dark:text-[#10B981] tabular-nums">
                {activeProfile.favorableChineseYears
                  .map((y) => `${y} (${getChineseAnimalByYear(y).name})`)
                  .join(' · ')}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-zinc-500 dark:text-zinc-400">Années de vigilance</span>
              <span className="font-mono font-medium text-red-700 dark:text-[#EF4444] tabular-nums">
                {activeProfile.vigilanceChineseYears
                  .map((y) => `${y} (${getChineseAnimalByYear(y).name})`)
                  .join(' · ')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. ROUE OCCIDENTALE */}
      <div className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 flex flex-col justify-between gap-5">
        <div className="space-y-1">
          <div className="text-xs font-medium text-[#8F6D22] dark:text-[#C9A24D]">
            Roue interactive · Astrologie occidentale
          </div>
          <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
            Les 12 signes du zodiaque
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Cliquez sur un signe pour explorer vos saisons amies ({activeProfile.westernSign.element}), votre signe opposé et la saison en cours.
          </p>
        </div>

        <div className="flex flex-col items-center">
          <svg
            viewBox="0 0 340 340"
            className="w-full max-w-[300px] h-auto select-none"
            role="img"
            aria-label="Roue interactive des 12 signes occidentaux"
          >
            {WESTERN_SIGNS.map((sign, idx) => {
              const startDeg = idx * 30 - 15;
              const endDeg = startDeg + 30;
              const midDeg = idx * 30;
              const isMine = sign.id === activeProfile.westernSign.id;
              const isFriend = activeProfile.westernSign.friendsIds.includes(sign.id);
              const isOpposite = activeProfile.westernSign.oppositeId === sign.id;
              const isCurrentSeason = sign.id === currentSeasonSign.id;
              const isSelected = sign.id === selectedWestern.id;

              const symPos = polarToCartesian(170, 170, 118, midDeg);
              const namePos = polarToCartesian(170, 170, 96, midDeg);
              const outerDot = polarToCartesian(170, 170, 156, midDeg);

              let fillClass = 'fill-zinc-100 dark:fill-white/[0.04]';
              if (isMine) fillClass = 'fill-[#C9A24D]';
              else if (isFriend) fillClass = 'fill-emerald-500/20 dark:fill-[#10B981]/20';
              else if (isOpposite) fillClass = 'fill-amber-500/20 dark:fill-[#F59E0B]/20';

              return (
                <g
                  key={sign.id}
                  onClick={() => setSelectedWesternId(sign.id)}
                  className="cursor-pointer transition-opacity hover:opacity-90"
                >
                  <path
                    d={describeAnnularSector(170, 170, 68, 148, startDeg + 0.8, endDeg - 0.8)}
                    className={`${fillClass} ${
                      isSelected
                        ? 'stroke-[#8F6D22] dark:stroke-[#E5C97B]'
                        : 'stroke-zinc-300/70 dark:stroke-white/[0.10]'
                    }`}
                    strokeWidth={isSelected ? 2.2 : 1}
                  />
                  <text
                    x={symPos.x}
                    y={symPos.y + 4}
                    textAnchor="middle"
                    className={`text-[14px] pointer-events-none ${
                      isMine
                        ? 'fill-[#0F1115] font-semibold'
                        : 'fill-zinc-900 dark:fill-zinc-100'
                    }`}
                  >
                    {sign.symbol}
                  </text>
                  <text
                    x={namePos.x}
                    y={namePos.y + 3}
                    textAnchor="middle"
                    className={`text-[7.5px] font-medium pointer-events-none ${
                      isMine
                        ? 'fill-[#0F1115]/85'
                        : 'fill-zinc-500 dark:fill-zinc-400'
                    }`}
                  >
                    {sign.name.slice(0, 4)}
                  </text>
                  {isCurrentSeason && (
                    <circle
                      cx={outerDot.x}
                      cy={outerDot.y}
                      r="3.5"
                      className="fill-[#C9A24D]"
                    >
                      <title>Saison en cours ({currentSeasonSign.name})</title>
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Center hub */}
            <circle
              cx="170"
              cy="170"
              r="60"
              className="fill-[#FAF9F6] dark:fill-[#0F1115] stroke-zinc-200 dark:stroke-white/10"
              strokeWidth="1"
            />
            <text
              x="170"
              y="163"
              textAnchor="middle"
              className="fill-[#8F6D22] dark:fill-[#C9A24D] text-[13px] font-display font-medium"
            >
              {activeProfile.westernSign.symbol} {activeProfile.westernSign.name}
            </text>
            <text
              x="170"
              y="179"
              textAnchor="middle"
              className="fill-zinc-500 dark:fill-zinc-400 text-[10px] font-mono"
            >
              {activeProfile.westernSign.element} · {activeProfile.westernSign.modality}
            </text>
          </svg>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C9A24D]" />
              Ton Soleil
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]/60" />
              Saisons amies
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/60" />
              Opposé
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#C9A24D]" />
              En cours : {currentSeasonSign.name}
            </span>
          </div>
        </div>

        {/* Selected western sign readout */}
        <div className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                {selectedWestern.symbol} {selectedWestern.name}
                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 ml-2">
                  {selectedWestern.dateRange}
                </span>
              </h3>
              {selectedWestern.id === currentSeasonSign.id && (
                <span className="text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                  Saison en cours
                </span>
              )}
            </div>
            <div className={`text-xs font-semibold ${westernRole.tone}`}>
              {westernRole.label}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pt-0.5">
              {selectedWestern.traits}
            </p>
          </div>

          <div className="pt-3 border-t border-zinc-200/70 dark:border-white/[0.06] space-y-1.5 text-xs">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-zinc-500 dark:text-zinc-400">Saisons amies</span>
              <span className="font-medium text-emerald-700 dark:text-[#10B981]">
                {activeProfile.westernSign.friendsIds
                  .map((id) => WESTERN_SIGNS.find((s) => s.id === id)?.name)
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-zinc-500 dark:text-zinc-400">Saison opposée</span>
              <span className="font-medium text-amber-700 dark:text-[#F59E0B]">
                {WESTERN_SIGNS.find((s) => s.id === activeProfile.westernSign.oppositeId)?.name}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
