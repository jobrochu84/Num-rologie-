import {
  DAILY_CUE_GRID,
  DailyCueProfile,
  IDENTITY_PROFILE,
  TradingStatus,
} from '../data/profileData';

const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U', 'Y']);

export function sumDigits(n: number): number {
  return Math.abs(Math.trunc(n))
    .toString()
    .split('')
    .reduce((acc, ch) => acc + Number(ch), 0);
}

export function reduceToSingle(n: number): number {
  let current = Math.abs(Math.trunc(n));
  while (current > 9) {
    current = sumDigits(current);
  }
  return current;
}

export function reduceKeepMaster(n: number): number {
  let current = Math.abs(Math.trunc(n));
  while (current > 9 && current !== 11 && current !== 22) {
    current = sumDigits(current);
  }
  return current;
}

export function formatNumberDisplay(val: number): string {
  if (val === 11) return '11/2';
  if (val === 22) return '22/4';
  return String(val);
}

export function toCueKey(val: number): DailyCueProfile['key'] {
  const reduced = val === 11 ? 2 : val === 22 ? 4 : reduceToSingle(val);
  switch (reduced) {
    case 1: return '1';
    case 2: return '11/2';
    case 3: return '3';
    case 4: return '4/22';
    case 5: return '5';
    case 6: return '6';
    case 7: return '7';
    case 8: return '8';
    default: return '9';
  }
}

export interface DayNumerologyCalculation {
  dateKey: string;
  date: Date;
  weekdayLabel: string;
  weekdayShort: string;
  dayOfMonth: number;
  monthNumber: number;
  year: number;
  isTuesdayOrThursday: boolean;
  isYearEndHolidayPause: boolean;
  birthConstant: number;
  yearReduced: number;
  personalYearRaw: number;
  personalYear: number;
  personalMonthRaw: number;
  personalMonth: number;
  personalDayRaw: number;
  personalDay: number;
  displayPersonalDay: string;
  isMasterDay: boolean;
  cue: DailyCueProfile;
  effectiveTradingStatus: TradingStatus;
  effectiveTradingReason: string;
}

const WEEKDAY_FR = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const WEEKDAY_SHORT_FR = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const MONTH_FR = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(base: Date, days: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
}

export function formatFrenchDate(date: Date): string {
  return `${date.getDate()} ${MONTH_FR[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatShortFrenchDate(date: Date): string {
  return `${date.getDate()} ${MONTH_FR[date.getMonth()].slice(0, 4)}.`;
}

export function isHolidayPauseDate(date: Date): boolean {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return (m === 12 && d >= 23) || (m === 1 && d <= 3);
}

export function computeDayNumerology(inputDate: Date): DayNumerologyCalculation {
  const date = new Date(inputDate.getFullYear(), inputDate.getMonth(), inputDate.getDate());
  const year = date.getFullYear();
  const monthNumber = date.getMonth() + 1;
  const dayOfMonth = date.getDate();
  const dow = date.getDay();
  const isTuesdayOrThursday = dow === 2 || dow === 4;
  const holidayPause = isHolidayPauseDate(date);

  const birthConstant = IDENTITY_PROFILE.birthConstant; // 7 (12 + 4 = 16 -> 7)
  const yearReduced = reduceToSingle(sumDigits(year));
  const personalYearRaw = yearReduced + birthConstant;
  const personalYear = reduceToSingle(personalYearRaw);

  const personalMonthRaw = personalYear + monthNumber;
  const personalMonth = reduceKeepMaster(personalMonthRaw);

  const personalDayRaw = personalMonth + dayOfMonth;
  const personalDay = reduceKeepMaster(personalDayRaw);
  const cueKey = toCueKey(personalDay);
  const cue = DAILY_CUE_GRID[cueKey];

  const isMasterDay = personalDay === 11 || personalDay === 22;
  const displayPersonalDay =
    personalDay === 11
      ? '11/2'
      : personalDay === 22
        ? '22/4'
        : String(personalDay);

  let effectiveTradingStatus: TradingStatus = cue.tradingStatus;
  let effectiveTradingReason = cue.tradingRule;

  if (holidayPause) {
    effectiveTradingStatus = 'off';
    effectiveTradingReason =
      'Période creuse de fin d’année (23 décembre au 3 janvier) : OFF automatique, aucun graphique.';
  } else if (cue.tradingStatus === 'off') {
    effectiveTradingStatus = 'off';
    effectiveTradingReason = `${cue.label} : interdiction stricte de trader, même un mardi ou jeudi.`;
  } else if (cue.tradingStatus === 'caution') {
    if (isTuesdayOrThursday) {
      effectiveTradingStatus = 'caution';
      effectiveTradingReason = `${WEEKDAY_FR[dow]} favorable + ${cue.label} : prudence stricte, uniquement sous calme parfait.`;
    } else {
      effectiveTradingStatus = 'off';
      effectiveTradingReason = `${cue.label} hors mardi/jeudi : passer son tour selon la règle de prudence.`;
    }
  } else if (cue.tradingStatus === 'green') {
    if (isTuesdayOrThursday) {
      effectiveTradingStatus = 'green';
      effectiveTradingReason = `Session prioritaire : ${WEEKDAY_FR[dow]} institutionnel combiné au ${cue.label}.`;
    } else {
      effectiveTradingStatus = 'caution';
      effectiveTradingReason = `${cue.label} favorable sur le mental, mais hors mardi/jeudi : sélectivité accrue.`;
    }
  }

  return {
    dateKey: toDateKey(date),
    date,
    weekdayLabel: WEEKDAY_FR[dow],
    weekdayShort: WEEKDAY_SHORT_FR[dow],
    dayOfMonth,
    monthNumber,
    year,
    isTuesdayOrThursday,
    isYearEndHolidayPause: holidayPause,
    birthConstant,
    yearReduced,
    personalYearRaw,
    personalYear,
    personalMonthRaw,
    personalMonth,
    personalDayRaw,
    personalDay,
    displayPersonalDay,
    isMasterDay,
    cue,
    effectiveTradingStatus,
    effectiveTradingReason,
  };
}

export interface NameCalcResult {
  cleaned: string;
  pythagorean: {
    total: number;
    reduced: string;
    vowels: number;
    vowelsReduced: string;
    consonants: number;
    consonantsReduced: string;
    letters: Array<{ ch: string; val: number; isVowel: boolean }>;
  };
  chaldean: {
    total: number;
    reduced: string;
    letters: Array<{ ch: string; val: number }>;
  };
}

export function normalizeLetters(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

export function calculateNameNumerology(rawInput: string): NameCalcResult {
  const cleaned = normalizeLetters(rawInput);
  const pythLetters: Array<{ ch: string; val: number; isVowel: boolean }> = [];
  const chaldLetters: Array<{ ch: string; val: number }> = [];

  let pTotal = 0;
  let pVowels = 0;
  let pConsonants = 0;
  let cTotal = 0;

  for (const ch of cleaned) {
    const pv = PYTHAGOREAN_MAP[ch] ?? 0;
    const cv = CHALDEAN_MAP[ch] ?? 0;
    const isVowel = VOWELS.has(ch);

    pythLetters.push({ ch, val: pv, isVowel });
    chaldLetters.push({ ch, val: cv });

    pTotal += pv;
    if (isVowel) pVowels += pv;
    else pConsonants += pv;
    cTotal += cv;
  }

  return {
    cleaned,
    pythagorean: {
      total: pTotal,
      reduced: formatNumberDisplay(reduceKeepMaster(pTotal)),
      vowels: pVowels,
      vowelsReduced: formatNumberDisplay(reduceKeepMaster(pVowels)),
      consonants: pConsonants,
      consonantsReduced: formatNumberDisplay(reduceKeepMaster(pConsonants)),
      letters: pythLetters,
    },
    chaldean: {
      total: cTotal,
      reduced: formatNumberDisplay(reduceKeepMaster(cTotal)),
      letters: chaldLetters,
    },
  };
}

export function getCurrentEstWindow(): {
  estTimeDisplay: string;
  label: string;
  status: 'elite' | 'dead' | 'closed' | 'transition';
  detail: string;
} {
  const now = new Date();
  const estFormatter = new Intl.DateTimeFormat('fr-CA', {
    timeZone: 'America/Toronto',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = estFormatter.formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const totalMin = hour * 60 + minute;
  const estTimeDisplay = `${String(hour).padStart(2, '0')} h ${String(minute).padStart(2, '0')} EST`;

  if (totalMin >= 8 * 60 && totalMin < 11 * 60) {
    return {
      estTimeDisplay,
      label: 'Fenêtre d’élite active',
      status: 'elite',
      detail: '08 h 00 – 11 h 00 EST · Londres/NY et ouverture US (09 h 30).',
    };
  }
  if (totalMin >= 11 * 60 + 30 && totalMin < 13 * 60 + 30) {
    return {
      estTimeDisplay,
      label: 'Zone morte',
      status: 'dead',
      detail: '11 h 30 – 13 h 30 EST · Faible volume de midi : aucune nouvelle position.',
    };
  }
  if (totalMin >= 15 * 60 || totalMin < 8 * 60) {
    return {
      estTimeDisplay,
      label: 'Hors session',
      status: 'closed',
      detail: 'Arrêt total à 15 h 00 EST · Reprise possible demain dès 08 h 00 EST si le filtre est vert.',
    };
  }
  return {
    estTimeDisplay,
    label: 'Hors fenêtre principale',
    status: 'transition',
    detail: 'Prudence : clôturer les positions matinales et éviter de forcer une entrée tardive.',
  };
}
