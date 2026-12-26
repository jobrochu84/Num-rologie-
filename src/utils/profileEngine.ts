import {
  CHINESE_ANIMALS,
  ChineseAnimalInfo,
  JONATHAN_NATAL_CHART,
  WESTERN_SIGNS,
  WesternSignInfo,
} from '../data/enrichedData';
import {
  DAILY_CUE_GRID,
  DailyCueProfile,
  TradingStatus,
} from '../data/profileData';
import {
  DayNumerologyCalculation,
  addDays,
  calculateNameNumerology,
  formatFrenchDate,
  formatNumberDisplay,
  isHolidayPauseDate,
  normalizeLetters,
  reduceKeepMaster,
  reduceToSingle,
  sumDigits,
  toCueKey,
  toDateKey,
} from './numerology';

export interface StoredProfile {
  id: string;
  fullName: string;
  usageName: string;
  birthDate: string; // YYYY-MM-DD
  relation?: string;
  isDefault?: boolean;
}

export const JONATHAN_PROFILE: StoredProfile = {
  id: 'jonathan',
  fullName: 'Jonathan Joseph Brochu',
  usageName: 'Jonathan Brochu',
  birthDate: '1984-04-12',
  relation: 'Profil principal',
  isDefault: true,
};

export interface LifeCyclePhase {
  index: 1 | 2 | 3;
  name: string;
  sourceLabel: string;
  value: string;
  ageRange: string;
  yearRange: string;
  isCurrent: boolean;
  interpretation: string;
}

export interface PinnacleOrChallengePhase {
  index: 1 | 2 | 3 | 4;
  label: string;
  value: string;
  ageRange: string;
  yearRange: string;
  isCurrent: boolean;
  interpretation: string;
}

export interface NextTransitionInfo {
  phaseLabel: string;
  targetValue: string;
  ageAtTransition: number;
  dateLabel: string;
  summary: string;
}

export interface PythagoreanRoadmap {
  age: number;
  cycles: LifeCyclePhase[];
  pinnacles: PinnacleOrChallengePhase[];
  challenges: PinnacleOrChallengePhase[];
  majorChallenge: string;
  karmicDebts: Array<{ code: string; source: string; meaning: string }>;
  nextTransition: NextTransitionInfo | null;
}

export interface ComputedProfile {
  raw: StoredProfile;
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  birthConstant: number;
  lifePathRaw: number;
  lifePathDisplay: string;
  lifePathSingle: number;
  dayNumberDisplay: string;
  monthNumberDisplay: string;
  yearNumberDisplay: string;
  nameOfficial: ReturnType<typeof calculateNameNumerology>;
  nameUsage: ReturnType<typeof calculateNameNumerology>;
  maturityDisplay: string;
  westernSign: WesternSignInfo;
  chineseAnimal: ChineseAnimalInfo;
  chineseElement: string;
  chinesePolarity: 'Yang' | 'Yin';
  favorableChineseYears: number[];
  vigilanceChineseYears: number[];
  roadmap: PythagoreanRoadmap;
  todayNumerology: DayNumerologyCalculation;
}

const MONTH_FR = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

const WEEKDAY_FR = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const WEEKDAY_SHORT_FR = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

const CYCLE_MEANINGS: Record<string, string> = {
  '1': 'Affirmation d’indépendance, initiatives pionnières et forge de l’autonomie.',
  '2': 'Apprentissage de la coopération, écoute fine, diplomatie et liens choisis.',
  '3': 'Expression créative, communication, sociabilité et mise en lumière des idées.',
  '4': 'Construction de fondations solides, discipline méthodique et sens du réel.',
  '5': 'Mouvement, liberté d’expérimentation, pivots constructifs et ouverture.',
  '6': 'Responsabilités humaines, équilibre familial, service et harmonie concrète.',
  '7': 'Recul analytique, maturité intérieure, spécialisation et quête de lucidité.',
  '8': 'Consolidation matérielle, autorité exécutive, finances et résultats tangibles.',
  '9': 'Synthèse humaniste, transmission, clôture des chapitres anciens et vision globale.',
  '11/2': 'Cycle d’intuition aiguë et d’inspiration à ancrer par la diplomatie et le calme.',
  '22/4': 'Cycle de grand bâtisseur : concrétiser une vision d’envergure par la rigueur.',
};

const PINNACLE_MEANINGS: Record<string, string> = {
  '1': 'Prendre les commandes, affirmer sa voie propre et lancer de nouvelles structures.',
  '2': 'Alliances stratégiques, médiation, sens du détail et maturation patiente.',
  '3': 'Visibilité, expression verbale, créativité et transmission fluide.',
  '4': 'Bâtir durablement, organiser ses systèmes et consolider la sécurité matérielle.',
  '5': 'Liberté, mobilité, renouvellement des formats et agilité face au changement.',
  '6': 'Ancrage affectif, leadership bienveillant, conseil et responsabilité collective.',
  '7': 'Spécialisation, lucidité analytique, recul stratégique et maîtrise intérieure.',
  '8': 'Puissance financière, arbitrage de haut niveau et récolte concrète des efforts.',
  '9': 'Rayonnement large, transmission, épuration et impact au service du collectif.',
  '11/2': 'Phase d’éclairage intuitif : canaliser les perceptions fines dans du tangible.',
  '22/4': 'Réalisation d’envergure structurée combinant vision et discipline matérielle.',
};

const CHALLENGE_MEANINGS: Record<string, string> = {
  '0': 'Défi de choix libre (tous les défis potentiels ou aucun obstacle figé) : rester lucide et choisir consciemment sa direction sans dispersion.',
  '1': 'Développer une autonomie ferme sans basculer dans l’impulsivité ni la lutte d’ego.',
  '2': 'Apprivoiser l’hypersensibilité, poser ses limites et coopérer sans s’effacer.',
  '3': 'Canaliser la créativité et la parole pour éviter la dispersion ou l’autocensure.',
  '4': 'Apprivoiser la méthode, la régularité et la patience sans devenir rigide.',
  '5': 'Gérer le besoin de mouvement et de liberté sans céder à l’instabilité.',
  '6': 'Assumer ses responsabilités sans perfectionnisme ni charge excessive pour autrui.',
  '7': 'Sortir de la suranalyse ou de l’isolement en reliant réflexion et action réelle.',
  '8': 'Construire un rapport sain au pouvoir, à l’argent et au contrôle.',
};

const KARMIC_DEBT_MEANINGS: Record<string, string> = {
  '13/4': 'Apprentissage de la constance, du travail structuré et du refus des raccourcis.',
  '14/5': 'Apprentissage de la mesure face aux excès, de la discipline dans la liberté.',
  '16/7': 'Affranchissement des fausses certitudes et de l’ego pour rebâtir sur le réel lucide.',
  '19/1': 'Autonomie responsable conciliant initiative personnelle et écoute véritable d’autrui.',
};

// Approximate Lunar New Year start date (month 1-based, day) for common years 1940-2040
const LNY_DATES: Record<number, [number, number]> = {
  1970: [2, 6], 1971: [1, 27], 1972: [2, 15], 1973: [2, 3], 1974: [1, 23],
  1975: [2, 11], 1976: [1, 31], 1977: [2, 18], 1978: [2, 7], 1979: [1, 28],
  1980: [2, 16], 1981: [2, 5], 1982: [1, 25], 1983: [2, 13], 1984: [2, 2],
  1985: [2, 20], 1986: [2, 9], 1987: [1, 29], 1988: [2, 17], 1989: [2, 6],
  1990: [1, 27], 1991: [2, 15], 1992: [2, 4], 1993: [1, 23], 1994: [2, 10],
  1995: [1, 31], 1996: [2, 19], 1997: [2, 7], 1998: [1, 28], 1999: [2, 16],
  2000: [2, 5], 2001: [1, 24], 2002: [2, 12], 2003: [2, 1], 2004: [1, 22],
  2005: [2, 9], 2006: [1, 29], 2007: [2, 18], 2008: [2, 7], 2009: [1, 26],
  2010: [2, 14], 2011: [2, 3], 2012: [1, 23], 2013: [2, 10], 2014: [1, 31],
  2015: [2, 19], 2016: [2, 8], 2017: [1, 28], 2018: [2, 16], 2019: [2, 5],
  2020: [1, 25], 2021: [2, 12], 2022: [2, 1], 2023: [1, 22], 2024: [2, 10],
  2025: [1, 29], 2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13],
  2030: [2, 3],
};

export function parseBirthDateParts(birthDate: string): { year: number; month: number; day: number } {
  const parts = birthDate.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n) && n > 0)) {
    return { year: parts[0], month: parts[1], day: parts[2] };
  }
  return { year: 1984, month: 4, day: 12 };
}

export function getWesternSignByDate(month: number, day: number): WesternSignInfo {
  for (const sign of WESTERN_SIGNS) {
    if (sign.startMonth <= sign.endMonth) {
      if (
        (month === sign.startMonth && day >= sign.startDay) ||
        (month === sign.endMonth && day <= sign.endDay)
      ) {
        return sign;
      }
    } else {
      // Capricorn wraps Dec -> Jan
      if (
        (month === sign.startMonth && day >= sign.startDay) ||
        (month === sign.endMonth && day <= sign.endDay)
      ) {
        return sign;
      }
    }
  }
  return WESTERN_SIGNS[0];
}

export function getChineseAnimalByYear(year: number): ChineseAnimalInfo {
  const idx = (((year - 1984) % 12) + 12) % 12;
  return CHINESE_ANIMALS[idx];
}

export function getChineseSignForBirthDate(year: number, month: number, day: number): {
  animal: ChineseAnimalInfo;
  element: string;
  polarity: 'Yang' | 'Yin';
  astroYear: number;
} {
  let astroYear = year;
  const lny = LNY_DATES[year];
  if (lny) {
    if (month < lny[0] || (month === lny[0] && day < lny[1])) {
      astroYear = year - 1;
    }
  } else if (month === 1 || (month === 2 && day < 4)) {
    astroYear = year - 1;
  }

  const animal = getChineseAnimalByYear(astroYear);
  const lastDigit = ((astroYear % 10) + 10) % 10;
  const elementMap: Record<number, string> = {
    0: 'Métal', 1: 'Métal',
    2: 'Eau', 3: 'Eau',
    4: 'Bois', 5: 'Bois',
    6: 'Feu', 7: 'Feu',
    8: 'Terre', 9: 'Terre',
  };
  const polarity: 'Yang' | 'Yin' = astroYear % 2 === 0 ? 'Yang' : 'Yin';

  return {
    animal,
    element: elementMap[lastDigit] ?? 'Bois',
    polarity,
    astroYear,
  };
}

export function computeDayForBirthConstant(
  inputDate: Date,
  birthConstant: number
): DayNumerologyCalculation {
  const date = new Date(inputDate.getFullYear(), inputDate.getMonth(), inputDate.getDate());
  const year = date.getFullYear();
  const monthNumber = date.getMonth() + 1;
  const dayOfMonth = date.getDate();
  const dow = date.getDay();
  const isTuesdayOrThursday = dow === 2 || dow === 4;
  const holidayPause = isHolidayPauseDate(date);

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

function getExactAge(birthYear: number, birthMonth: number, birthDay: number, ref: Date): number {
  let age = ref.getFullYear() - birthYear;
  const m = ref.getMonth() + 1;
  const d = ref.getDate();
  if (m < birthMonth || (m === birthMonth && d < birthDay)) {
    age -= 1;
  }
  return Math.max(0, age);
}

function detectKarmicDebtRaw(n: number): string | null {
  let current = Math.abs(Math.trunc(n));
  const visited = new Set<number>();
  while (current > 9 && !visited.has(current)) {
    visited.add(current);
    if (current === 13) return '13/4';
    if (current === 14) return '14/5';
    if (current === 16) return '16/7';
    if (current === 19) return '19/1';
    current = sumDigits(current);
  }
  return null;
}

export function computeFullProfile(
  profile: StoredProfile,
  referenceDate: Date
): ComputedProfile {
  const { year: birthYear, month: birthMonth, day: birthDay } = parseBirthDateParts(
    profile.birthDate
  );

  const monthKeep = reduceKeepMaster(birthMonth);
  const monthSingle = reduceToSingle(birthMonth);

  const dayKeep = reduceKeepMaster(birthDay);
  const daySingle = reduceToSingle(birthDay);

  const yearSum = sumDigits(birthYear);
  const yearKeep = reduceKeepMaster(yearSum);
  const yearSingle = reduceToSingle(yearSum);

  const birthConstant = reduceToSingle(birthDay + birthMonth);

  const lpComponentSum = birthDay + birthMonth + yearKeep;
  const lifePathVal = reduceKeepMaster(lpComponentSum);
  const lifePathSingle = reduceToSingle(lifePathVal);
  const lifePathDisplay = formatNumberDisplay(lifePathVal);

  const nameOfficial = calculateNameNumerology(profile.fullName);
  const nameUsage = calculateNameNumerology(profile.usageName || profile.fullName);

  const exprSingle = reduceToSingle(nameOfficial.pythagorean.total);
  const maturityVal = reduceKeepMaster(lifePathVal + exprSingle);
  const maturityDisplay = formatNumberDisplay(maturityVal);

  const westernSign = getWesternSignByDate(birthMonth, birthDay);
  const chinese = getChineseSignForBirthDate(birthYear, birthMonth, birthDay);

  // Favorable & Vigilance Chinese years from current year (2026..2052)
  const startScan = referenceDate.getFullYear();
  const favorableChineseYears: number[] = [];
  const vigilanceChineseYears: number[] = [];
  const allySet = new Set([chinese.animal.id, chinese.animal.secretAlly, ...chinese.animal.trineAllies]);

  for (let y = startScan; y <= startScan + 26; y++) {
    const yAnimal = getChineseAnimalByYear(y);
    if (yAnimal.id === chinese.animal.clash && vigilanceChineseYears.length < 3) {
      vigilanceChineseYears.push(y);
    }
    if (allySet.has(yAnimal.id) && y > startScan && favorableChineseYears.length < 4) {
      favorableChineseYears.push(y);
    }
  }

  // Pythagorean Roadmap
  const age = getExactAge(birthYear, birthMonth, birthDay, referenceDate);

  // 3 Grands Cycles de vie (standard 0-28, 28-55, 56+)
  const c1End = 28;
  const c2End = 55;
  const c1Val = formatNumberDisplay(monthKeep);
  const c2Val = formatNumberDisplay(dayKeep);
  const c3Val = formatNumberDisplay(yearKeep);

  const cycles: LifeCyclePhase[] = [
    {
      index: 1,
      name: 'Cycle 1 · Formation',
      sourceLabel: `Mois (${birthMonth})`,
      value: c1Val,
      ageRange: `0 – ${c1End} ans`,
      yearRange: `${birthYear} – ${birthYear + c1End}`,
      isCurrent: age < c1End,
      interpretation: CYCLE_MEANINGS[c1Val] ?? CYCLE_MEANINGS[String(monthSingle)],
    },
    {
      index: 2,
      name: 'Cycle 2 · Productif',
      sourceLabel: `Jour (${birthDay})`,
      value: c2Val,
      ageRange: `${c1End} – ${c2End} ans`,
      yearRange: `${birthYear + c1End} – ${birthYear + c2End}`,
      isCurrent: age >= c1End && age < c2End,
      interpretation: CYCLE_MEANINGS[c2Val] ?? CYCLE_MEANINGS[String(daySingle)],
    },
    {
      index: 3,
      name: 'Cycle 3 · Récolte',
      sourceLabel: `Année (${birthYear})`,
      value: c3Val,
      ageRange: `${c2End} ans et +`,
      yearRange: `${birthYear + c2End}+`,
      isCurrent: age >= c2End,
      interpretation: CYCLE_MEANINGS[c3Val] ?? CYCLE_MEANINGS[String(yearSingle)],
    },
  ];

  // 4 Réalisations (Apogées) & 4 Défis
  const p1End = 36 - lifePathSingle;
  const p2End = p1End + 9;
  const p3End = p2End + 9;

  const p1Num = reduceKeepMaster(monthSingle + daySingle);
  const p2Num = reduceKeepMaster(daySingle + yearSingle);
  const p3Num = reduceKeepMaster(reduceToSingle(p1Num) + reduceToSingle(p2Num));
  const p4Num = reduceKeepMaster(monthSingle + yearSingle);

  const p1Val = formatNumberDisplay(p1Num);
  const p2Val = formatNumberDisplay(p2Num);
  const p3Val = formatNumberDisplay(p3Num);
  const p4Val = formatNumberDisplay(p4Num);

  const monthName = MONTH_FR[birthMonth - 1] ?? 'avril';

  const pinnacles: PinnacleOrChallengePhase[] = [
    {
      index: 1,
      label: '1re Réalisation',
      value: p1Val,
      ageRange: `0 – ${p1End} ans`,
      yearRange: `${birthYear} – ${birthYear + p1End}`,
      isCurrent: age < p1End,
      interpretation: PINNACLE_MEANINGS[p1Val] ?? PINNACLE_MEANINGS[String(reduceToSingle(p1Num))],
    },
    {
      index: 2,
      label: '2e Réalisation',
      value: p2Val,
      ageRange: `${p1End} – ${p2End} ans`,
      yearRange: `${birthYear + p1End} – ${birthYear + p2End}`,
      isCurrent: age >= p1End && age < p2End,
      interpretation: PINNACLE_MEANINGS[p2Val] ?? PINNACLE_MEANINGS[String(reduceToSingle(p2Num))],
    },
    {
      index: 3,
      label: '3e Réalisation',
      value: p3Val,
      ageRange: `${p2End} – ${p3End} ans`,
      yearRange: `${birthYear + p2End} – ${birthYear + p3End}`,
      isCurrent: age >= p2End && age < p3End,
      interpretation: PINNACLE_MEANINGS[p3Val] ?? PINNACLE_MEANINGS[String(reduceToSingle(p3Num))],
    },
    {
      index: 4,
      label: '4e Réalisation',
      value: p4Val,
      ageRange: `${p3End} ans et +`,
      yearRange: `${birthYear + p3End}+`,
      isCurrent: age >= p3End,
      interpretation: PINNACLE_MEANINGS[p4Val] ?? PINNACLE_MEANINGS[String(reduceToSingle(p4Num))],
    },
  ];

  const ch1 = Math.abs(monthSingle - daySingle);
  const ch2 = Math.abs(daySingle - yearSingle);
  const ch3 = Math.abs(ch1 - ch2); // Défi majeur
  const ch4 = Math.abs(monthSingle - yearSingle);

  const challenges: PinnacleOrChallengePhase[] = [
    {
      index: 1,
      label: '1er Défi',
      value: String(ch1),
      ageRange: `0 – ${p1End} ans`,
      yearRange: `${birthYear} – ${birthYear + p1End}`,
      isCurrent: age < p1End,
      interpretation: CHALLENGE_MEANINGS[String(ch1)] ?? CHALLENGE_MEANINGS['0'],
    },
    {
      index: 2,
      label: '2e Défi',
      value: String(ch2),
      ageRange: `${p1End} – ${p2End} ans`,
      yearRange: `${birthYear + p1End} – ${birthYear + p2End}`,
      isCurrent: age >= p1End && age < p2End,
      interpretation: CHALLENGE_MEANINGS[String(ch2)] ?? CHALLENGE_MEANINGS['0'],
    },
    {
      index: 3,
      label: '3e Défi (Défi majeur)',
      value: String(ch3),
      ageRange: `${p2End} – ${p3End} ans`,
      yearRange: `${birthYear + p2End} – ${birthYear + p3End}`,
      isCurrent: age >= p2End && age < p3End,
      interpretation: CHALLENGE_MEANINGS[String(ch3)] ?? CHALLENGE_MEANINGS['0'],
    },
    {
      index: 4,
      label: '4e Défi',
      value: String(ch4),
      ageRange: `${p3End} ans et +`,
      yearRange: `${birthYear + p3End}+`,
      isCurrent: age >= p3End,
      interpretation: CHALLENGE_MEANINGS[String(ch4)] ?? CHALLENGE_MEANINGS['0'],
    },
  ];

  // Next transition
  let nextTransition: NextTransitionInfo | null = null;
  if (age < p1End) {
    nextTransition = {
      phaseLabel: '2e Réalisation',
      targetValue: p2Val,
      ageAtTransition: p1End,
      dateLabel: `${monthName} ${birthYear + p1End}`,
      summary: `Passage vers la 2e Réalisation en ${p2Val} (Défi ${ch2}).`,
    };
  } else if (age < p2End) {
    nextTransition = {
      phaseLabel: '3e Réalisation',
      targetValue: p3Val,
      ageAtTransition: p2End,
      dateLabel: `${monthName} ${birthYear + p2End}`,
      summary: `Transition vers la 3e Réalisation en ${p3Val} dès ${monthName} ${birthYear + p2End} (Défi majeur ${ch3}).`,
    };
  } else if (age < p3End) {
    nextTransition = {
      phaseLabel: '4e Réalisation',
      targetValue: p4Val,
      ageAtTransition: p3End,
      dateLabel: `${monthName} ${birthYear + p3End}`,
      summary: `Transition vers la 4e Réalisation en ${p4Val} dès ${monthName} ${birthYear + p3End} (Défi ${ch4}).`,
    };
  }

  // Karmic debts detection
  const karmicDebts: Array<{ code: string; source: string; meaning: string }> = [];
  const seenDebt = new Set<string>();
  const checks: Array<{ raw: number; source: string }> = [
    { raw: birthDay, source: 'Jour de naissance' },
    { raw: lpComponentSum, source: 'Chemin de vie' },
    { raw: nameOfficial.pythagorean.total, source: 'Expression (nom complet)' },
    { raw: nameOfficial.pythagorean.vowels, source: 'Élan de l’âme' },
  ];
  for (const item of checks) {
    const code = detectKarmicDebtRaw(item.raw);
    if (code && !seenDebt.has(code)) {
      seenDebt.add(code);
      karmicDebts.push({
        code,
        source: item.source,
        meaning: KARMIC_DEBT_MEANINGS[code] ?? '',
      });
    }
  }

  const todayNumerology = computeDayForBirthConstant(referenceDate, birthConstant);

  return {
    raw: profile,
    birthYear,
    birthMonth,
    birthDay,
    birthConstant,
    lifePathRaw: lpComponentSum,
    lifePathDisplay,
    lifePathSingle,
    dayNumberDisplay: `${birthDay} / ${daySingle}`,
    monthNumberDisplay: String(birthMonth),
    yearNumberDisplay: formatNumberDisplay(yearKeep),
    nameOfficial,
    nameUsage,
    maturityDisplay,
    westernSign,
    chineseAnimal: chinese.animal,
    chineseElement: chinese.element,
    chinesePolarity: chinese.polarity,
    favorableChineseYears,
    vigilanceChineseYears,
    roadmap: {
      age,
      cycles,
      pinnacles,
      challenges,
      majorChallenge: String(ch3),
      karmicDebts,
      nextTransition,
    },
    todayNumerology,
  };
}

export function computeDynamicInclusionGrid(fullName: string) {
  const map: Record<string, number> = {
    A: 1, J: 1, S: 1, B: 2, K: 2, T: 2, C: 3, L: 3, U: 3,
    D: 4, M: 4, V: 4, E: 5, N: 5, W: 5, F: 6, O: 6, X: 6,
    G: 7, P: 7, Y: 7, H: 8, Q: 8, Z: 8, I: 9, R: 9,
  };
  const cleaned = normalizeLetters(fullName);
  const buckets: Record<number, Record<string, number>> = {
    1: {}, 2: {}, 3: {}, 4: {}, 5: {}, 6: {}, 7: {}, 8: {}, 9: {},
  };
  for (const ch of cleaned) {
    const d = map[ch];
    if (d) {
      buckets[d][ch] = (buckets[d][ch] ?? 0) + 1;
    }
  }
  const labels: Record<number, string> = {
    1: 'Affirmation de soi, initiative, impulsion motrice.',
    2: 'Coopération, diplomatie et sens de la médiation.',
    3: 'Expression verbale, créativité et sociabilité.',
    4: 'Structuration, méthode, régularité et ancrage matériel.',
    5: 'Adaptabilité, mouvement et flexibilité mentale.',
    6: 'Sens des responsabilités, écoute et harmonie collective.',
    7: 'Recul, analyse intérieure et discernement.',
    8: 'Autorité concrète, arbitrage et maîtrise matérielle.',
    9: 'Empathie, vision globale et altruisme.',
  };

  return [1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
    const entries = Object.entries(buckets[digit]);
    const frequency = entries.reduce((sum, [, count]) => sum + count, 0);
    const letters =
      entries.length === 0
        ? 'Aucune'
        : entries.map(([ch, c]) => `${ch} (${c})`).join(', ');
    return {
      digit,
      frequency,
      letters,
      isKarmicLesson: frequency === 0,
      interpretation:
        frequency === 0
          ? `Leçon karmique (manque) : défi conscient autour de l’énergie du ${digit} (${labels[digit].toLowerCase()})`
          : labels[digit],
    };
  });
}

// ---------- 365-DAY CUE-STYLE ANNUAL CHART ----------
export type AnnualSeriesKey =
  | 'prosperite'
  | 'ouvertures'
  | 'tension'
  | 'changements'
  | 'pression';

export interface AnnualDayPoint {
  dayIndex: number;
  date: Date;
  dateKey: string;
  monthIndex: number;
  personalDayDisplay: string;
  cueTitle: string;
  prosperite: number; // +0..+100
  ouvertures: number; // +0..+100
  tension: number; // -100..0
  changements: number; // -100..0
  pression: number; // -100..0
}

export interface AnnualChartResult {
  year: number;
  points: AnnualDayPoint[];
  todayIndex: number | null;
  bestUpcoming: {
    workMoney: Array<{ date: Date; dateKey: string; label: string; reason: string; dayDisplay: string }>;
    openings: Array<{ date: Date; dateKey: string; label: string; reason: string; dayDisplay: string }>;
    takeSlow: Array<{ date: Date; dateKey: string; label: string; reason: string; dayDisplay: string }>;
  };
}

export function computeAnnualCueChart(
  year: number,
  birthConstant: number,
  todayDate: Date
): AnnualChartResult {
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const totalDays = isLeap ? 366 : 365;
  const jan1 = new Date(year, 0, 1);

  const rawPoints: Array<{
    date: Date;
    calc: DayNumerologyCalculation;
    p: number;
    o: number;
    t: number;
    c: number;
    pr: number;
  }> = [];

  for (let i = 0; i < totalDays; i++) {
    const d = addDays(jan1, i);
    const calc = computeDayForBirthConstant(d, birthConstant);
    const pm = reduceToSingle(calc.personalMonth);
    const pd = reduceToSingle(calc.personalDay);
    const angle = (i / totalDays) * Math.PI * 2;
    const seasonalWave = Math.sin(angle * 3 + pm * 0.45) * 14;
    const microWave = Math.cos(angle * 7 + pd * 0.5) * 8;

    // Positive curves (0..100)
    const workBase =
      (pd === 8 ? 82 : pd === 4 ? 78 : pd === 1 ? 72 : pd === 7 ? 64 : pd === 3 ? 52 : 36) +
      (pm === 8 || pm === 4 || pm === 1 ? 14 : pm === 7 ? 6 : 0) +
      (calc.isTuesdayOrThursday ? 8 : 0);

    const openBase =
      (pd === 1 ? 82 : pd === 3 ? 78 : pd === 5 ? 74 : pd === 2 ? 68 : pd === 6 ? 64 : 38) +
      (pm === 1 || pm === 3 || pm === 5 || pm === 6 ? 14 : 0);

    // Negative / Vigilance curves (0..100, later negated)
    const tensionBase =
      (pd === 2 ? 74 : pd === 9 ? 72 : pd === 6 ? 62 : pd === 5 ? 58 : 26) +
      (pm === 2 || pm === 9 || pm === 7 ? 15 : 0);

    const changeBase =
      (pd === 5 ? 84 : pd === 9 ? 68 : pd === 1 ? 52 : 24) +
      (pm === 5 || pm === 9 ? 16 : 0);

    const pressureBase =
      (pd === 8 ? 72 : pd === 4 ? 66 : pd === 7 ? 56 : pd === 9 ? 60 : 28) +
      (pm === 8 || pm === 4 ? 14 : 0) +
      (calc.isYearEndHolidayPause ? 12 : 0);

    rawPoints.push({
      date: d,
      calc,
      p: Math.max(12, Math.min(96, workBase + seasonalWave)),
      o: Math.max(12, Math.min(96, openBase - seasonalWave * 0.6 + microWave)),
      t: Math.max(10, Math.min(92, tensionBase + Math.cos(angle * 4 + pm) * 12)),
      c: Math.max(8, Math.min(90, changeBase + Math.sin(angle * 5 - pm * 0.6) * 14)),
      pr: Math.max(10, Math.min(92, pressureBase + Math.sin(angle * 2.5 + pd) * 10)),
    });
  }

  // Smooth with 11-day moving average so curves look like clean Cue Charts waves
  const half = 5;
  const todayKey = toDateKey(todayDate);
  let todayIndex: number | null = null;

  const points: AnnualDayPoint[] = rawPoints.map((item, idx) => {
    let sp = 0, so = 0, st = 0, sc = 0, spr = 0, count = 0;
    for (let j = Math.max(0, idx - half); j <= Math.min(totalDays - 1, idx + half); j++) {
      sp += rawPoints[j].p;
      so += rawPoints[j].o;
      st += rawPoints[j].t;
      sc += rawPoints[j].c;
      spr += rawPoints[j].pr;
      count++;
    }
    if (item.calc.dateKey === todayKey) {
      todayIndex = idx;
    }
    return {
      dayIndex: idx,
      date: item.date,
      dateKey: item.calc.dateKey,
      monthIndex: item.date.getMonth(),
      personalDayDisplay: item.calc.displayPersonalDay,
      cueTitle: item.calc.cue.shortTitle,
      prosperite: Math.round(sp / count),
      ouvertures: Math.round(so / count),
      tension: -Math.round(st / count),
      changements: -Math.round(sc / count),
      pression: -Math.round(spr / count),
    };
  });

  // Extract 3 upcoming key dates for each category (starting from today if same year, or start of year, or rolling next 90 days)
  const scanStart =
    todayDate.getFullYear() === year
      ? new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() + 1)
      : new Date(year, 0, 1);

  const workMoney: AnnualChartResult['bestUpcoming']['workMoney'] = [];
  const openings: AnnualChartResult['bestUpcoming']['openings'] = [];
  const takeSlow: AnnualChartResult['bestUpcoming']['takeSlow'] = [];

  for (let offset = 0; offset < 120; offset++) {
    if (workMoney.length >= 3 && openings.length >= 3 && takeSlow.length >= 3) break;
    const d = addDays(scanStart, offset);
    const calc = computeDayForBirthConstant(d, birthConstant);
    const pd = reduceToSingle(calc.personalDay);
    const dateLabel = `${calc.weekdayShort} ${formatFrenchDate(d)}`;

    if (
      workMoney.length < 3 &&
      (pd === 8 || pd === 4) &&
      calc.isTuesdayOrThursday &&
      !calc.isYearEndHolidayPause &&
      workMoney.every((x) => Math.abs(d.getTime() - x.date.getTime()) >= 4 * 86400000)
    ) {
      workMoney.push({
        date: d,
        dateKey: calc.dateKey,
        label: dateLabel,
        dayDisplay: calc.displayPersonalDay,
        reason:
          pd === 8
            ? 'Jour 8 + Mar/Jeu : arbitrage financier, décision d’affaires et Feu vert Trading.'
            : 'Jour 4/22 + Mar/Jeu : structuration solide, finances carrées et rigueur.',
      });
    } else if (
      openings.length < 3 &&
      (pd === 1 || pd === 3) &&
      openings.every((x) => Math.abs(d.getTime() - x.date.getTime()) >= 5 * 86400000)
    ) {
      openings.push({
        date: d,
        dateKey: calc.dateKey,
        label: dateLabel,
        dayDisplay: calc.displayPersonalDay,
        reason:
          pd === 1
            ? 'Jour 1 : lancer une initiative, appeler, ouvrir une nouvelle porte.'
            : 'Jour 3 : création de contenu, réseau fluide et visibilité naturelle.',
      });
    } else if (
      takeSlow.length < 3 &&
      (pd === 9 || pd === 7) &&
      takeSlow.every((x) => Math.abs(d.getTime() - x.date.getTime()) >= 6 * 86400000)
    ) {
      takeSlow.push({
        date: d,
        dateKey: calc.dateKey,
        label: dateLabel,
        dayDisplay: calc.displayPersonalDay,
        reason:
          pd === 9
            ? 'Jour 9 : clôturer, alléger l’agenda, éviter de forcer un lancement.'
            : 'Jour 7 : temps solo d’analyse calme, recul et protection de l’énergie.',
      });
    }
  }

  return {
    year,
    points,
    todayIndex,
    bestUpcoming: { workMoney, openings, takeSlow },
  };
}

// ---------- COMPATIBILITY & ALIGNMENT ----------
export type CompatibilityMode = 'amour' | 'amitie' | 'famille';

export interface CompatibilityReport {
  harmonyScore: number; // nuanced 48..94
  harmonyLabel: string;
  numerologyNote: string;
  chineseNote: string;
  westernNote: string;
  clicks: string[];
  frictions: string[];
  balanceKey: string;
}

const NUM_GROUPS: Record<number, 'action' | 'coeur' | 'mental'> = {
  1: 'action', 5: 'action', 8: 'action',
  2: 'coeur', 3: 'coeur', 6: 'coeur', 9: 'coeur',
  4: 'mental', 7: 'mental',
};

export function computeCompatibility(
  a: ComputedProfile,
  b: ComputedProfile,
  mode: CompatibilityMode
): CompatibilityReport {
  let score = 66;
  const clicks: string[] = [];
  const frictions: string[] = [];

  // 1. Numerology axis
  const gA = NUM_GROUPS[a.lifePathSingle];
  const gB = NUM_GROUPS[b.lifePathSingle];
  const exprA = reduceToSingle(a.nameOfficial.pythagorean.total);
  const exprB = reduceToSingle(b.nameOfficial.pythagorean.total);
  const soulA = reduceToSingle(a.nameOfficial.pythagorean.vowels);
  const soulB = reduceToSingle(b.nameOfficial.pythagorean.vowels);

  let numerologyNote = '';
  if (a.lifePathSingle === b.lifePathSingle) {
    score += 9;
    numerologyNote = `Chemins de vie jumeaux (${a.lifePathDisplay} & ${b.lifePathDisplay}) : compréhension rapide des rythmes et enjeux communs.`;
    clicks.push(`Compréhension instinctive des priorités (Chemins ${a.lifePathDisplay} et ${b.lifePathDisplay}).`);
    frictions.push('Effet miroir : vos angles morts se déclenchent parfois au même moment.');
  } else if (gA === gB) {
    score += 11;
    numerologyNote = `Chemins de vie dans la même famille vibratoire (${a.lifePathDisplay} & ${b.lifePathDisplay}), soutenus par des Élans de l’âme ${soulA} et ${soulB}.`;
    clicks.push(`Fluidité naturelle sur le rythme de vie (${a.lifePathDisplay} + ${b.lifePathDisplay}).`);
  } else if (
    (a.lifePathSingle === 2 && (b.lifePathSingle === 4 || b.lifePathSingle === 6 || b.lifePathSingle === 8)) ||
    (b.lifePathSingle === 2 && (a.lifePathSingle === 4 || a.lifePathSingle === 6 || a.lifePathSingle === 8))
  ) {
    score += 12;
    numerologyNote = `Complémentarité constructive entre intuition/écoute (${a.lifePathDisplay}) et ancrage concret (${b.lifePathDisplay}), Expression ${exprA} / ${exprB}.`;
    clicks.push('L’un apporte la vision fine et l’écoute, l’autre aide à structurer concrètement.');
  } else {
    score += 3;
    numerologyNote = `Dynamique de contraste entre Chemin ${a.lifePathDisplay} (Âme ${soulA}, Expr. ${exprA}) et Chemin ${b.lifePathDisplay} (Âme ${soulB}, Expr. ${exprB}).`;
    frictions.push(`Rythmes décisionnels différents entre un Chemin ${a.lifePathDisplay} et un Chemin ${b.lifePathDisplay}.`);
  }

  // 2. Chinese axis
  let chineseNote = '';
  if (a.chineseAnimal.secretAlly === b.chineseAnimal.id) {
    score += 12;
    chineseNote = `Allié secret (Liu He) : ${a.chineseAnimal.name} & ${b.chineseAnimal.name}. Soutien discret, solide et durable.`;
    clicks.push(`Alliance rare ${a.chineseAnimal.name}–${b.chineseAnimal.name} : confiance et loyauté dans la durée.`);
  } else if (a.chineseAnimal.trineAllies.includes(b.chineseAnimal.id)) {
    score += 10;
    chineseNote = `Triangle d’harmonie (San He) : ${a.chineseAnimal.name} & ${b.chineseAnimal.name} avancent dans le même sens.`;
    clicks.push(`Même tempo d’action entre ${a.chineseAnimal.name} et ${b.chineseAnimal.name}.`);
  } else if (a.chineseAnimal.clash === b.chineseAnimal.id) {
    score -= 10;
    chineseNote = `Axe de Clash frontal (${a.chineseAnimal.name} ↔ ${b.chineseAnimal.name}) : forte stimulation, mais vigilance sur les réactions à chaud.`;
    frictions.push(`Opposition directe ${a.chineseAnimal.name} / ${b.chineseAnimal.name} : risque de bras de fer ou d’impatience mutuelle.`);
  } else if (a.chineseAnimal.id === b.chineseAnimal.id) {
    score += 6;
    chineseNote = `Même signe chinois (${a.chineseAnimal.name}) : complicité évidente et réflexes similaires.`;
    clicks.push(`Complicité immédiate entre deux ${a.chineseAnimal.name}s.`);
  } else {
    score += 2;
    chineseNote = `Relation neutre et adaptable entre ${a.chineseAnimal.name} (${a.chineseElement}) et ${b.chineseAnimal.name} (${b.chineseElement}).`;
  }

  // 3. Western element axis
  const elA = a.westernSign.element;
  const elB = b.westernSign.element;
  let westernNote = '';

  const compatiblePairs = new Set(['Feu-Air', 'Air-Feu', 'Terre-Eau', 'Eau-Terre']);
  if (elA === elB) {
    score += 8;
    westernNote = `Même élément (${elA}) : ${a.westernSign.name} et ${b.westernSign.name} partagent le même langage spontané.`;
    clicks.push(`Énergie ${elA} partagée (${a.westernSign.name} & ${b.westernSign.name}).`);
  } else if (compatiblePairs.has(`${elA}-${elB}`)) {
    score += 9;
    westernNote = `Éléments complémentaires (${elA} + ${elB}) : ${a.westernSign.name} et ${b.westernSign.name} s’alimentent mutuellement.`;
    clicks.push(`Synergie ${elA} / ${elB} : équilibre entre impulsion et soutien.`);
  } else if (a.westernSign.oppositeId === b.westernSign.id) {
    score += 4;
    westernNote = `Signes opposés (${a.westernSign.name} ↔ ${b.westernSign.name}) : forte attraction polaire qui demande du tact.`;
    frictions.push(`Polarité ${a.westernSign.name} / ${b.westernSign.name} : points de vue parfois inverses sur la manière d’aborder un problème.`);
  } else {
    score -= 2;
    westernNote = `Éléments en ajustement (${elA} / ${elB}) : ${a.westernSign.name} et ${b.westernSign.name} demandent de traduire leurs besoins explicitement.`;
    frictions.push(`Décalage entre l’approche ${elA} (${a.westernSign.name}) et ${elB} (${b.westernSign.name}).`);
  }

  // Mode nuance
  const modeBalanceMap: Record<CompatibilityMode, string> = {
    amour:
      'En couple, privilégier des échanges directs sans non-dits et planifier des temps de respiration individuels lorsque la pression monte.',
    amitie:
      'En amitié, miser sur des projets ou sorties concrètes plutôt que d’attendre une disponibilité constante au quotidien.',
    famille:
      'En famille, clarifier les rôles et les attentes pratiques pour préserver la chaleur du lien sans surcharger qui que ce soit.',
  };

  if (clicks.length === 0) {
    clicks.push('Capacité à apprendre de deux grilles de lecture différentes sans routine.');
  }
  if (frictions.length === 0) {
    frictions.push('Éviter de prendre l’entente pour acquise : garder une communication claire sur les attentes.');
  }

  const finalScore = Math.max(46, Math.min(94, score));
  const harmonyLabel =
    finalScore >= 82
      ? 'Harmonie porteuse'
      : finalScore >= 68
        ? 'Complémentarité équilibrée'
        : 'Dynamique stimulante (ajustements requis)';

  return {
    harmonyScore: finalScore,
    harmonyLabel,
    numerologyNote,
    chineseNote,
    westernNote,
    clicks,
    frictions,
    balanceKey: modeBalanceMap[mode],
  };
}

export interface AlignmentReport {
  entityName: string;
  entityKind: 'projet' | 'marque' | 'lieu';
  pythagorean: string;
  chaldean: string;
  creationLifePath: string | null;
  creationAnimal: string | null;
  score: number;
  verdict: string;
  strengths: string[];
  watchouts: string[];
}

export function computeAlignment(
  profile: ComputedProfile,
  entityName: string,
  creationDateStr: string,
  entityKind: 'projet' | 'marque' | 'lieu'
): AlignmentReport {
  const calc = calculateNameNumerology(entityName);
  const pSingle = reduceToSingle(calc.pythagorean.total);
  const cSingle = reduceToSingle(calc.chaldean.total);

  let score = 68;
  const strengths: string[] = [];
  const watchouts: string[] = [];

  if (pSingle === 1 || pSingle === 4 || pSingle === 8 || pSingle === 2) {
    score += 10;
    strengths.push(
      `Vibration pythagoricienne ${calc.pythagorean.reduced} très cohérente avec une construction sérieuse et autonome.`
    );
  } else if (pSingle === 3 || pSingle === 6 || pSingle === 9) {
    score += 9;
    strengths.push(
      `Vibration pythagoricienne ${calc.pythagorean.reduced} favorable au rayonnement, au conseil et à l’adhésion humaine.`
    );
  } else {
    score += 5;
    strengths.push(
      `Vibration pythagoricienne ${calc.pythagorean.reduced} propice à l’agilité, à la différenciation ou à l’analyse.`
    );
  }

  if (cSingle === 1 || cSingle === 3 || cSingle === 6 || cSingle === 9 || calc.chaldean.reduced === '11/2') {
    score += 8;
    strengths.push(`Résonance phonétique chaldéenne (${calc.chaldean.reduced}) fluide avec le profil ${profile.raw.usageName}.`);
  } else if (cSingle === 4 || cSingle === 8) {
    score += 4;
    watchouts.push(`En chaldéen (${calc.chaldean.reduced}), exige de la discipline et une structure claire dès le départ.`);
  } else {
    watchouts.push(`En chaldéen (${calc.chaldean.reduced}), veiller à garder un positionnement lisible sans dispersion.`);
  }

  let creationLifePath: string | null = null;
  let creationAnimal: string | null = null;

  if (creationDateStr && /^\d{4}-\d{2}-\d{2}$/.test(creationDateStr)) {
    const { year, month, day } = parseBirthDateParts(creationDateStr);
    const lp = reduceKeepMaster(day + month + reduceKeepMaster(sumDigits(year)));
    creationLifePath = formatNumberDisplay(lp);
    const ch = getChineseSignForBirthDate(year, month, day);
    creationAnimal = `${ch.animal.name} de ${ch.element}`;

    if (profile.chineseAnimal.clash === ch.animal.id) {
      score -= 8;
      watchouts.push(`Date de création en année ${ch.animal.name} (Clash avec ${profile.chineseAnimal.name}) : prévoir des marges et avancer par jalons.`);
    } else if (
      profile.chineseAnimal.secretAlly === ch.animal.id ||
      profile.chineseAnimal.trineAllies.includes(ch.animal.id)
    ) {
      score += 8;
      strengths.push(`Date de création en année alliée (${ch.animal.name}) : excellent soutien de rythme.`);
    } else {
      strengths.push(`Chemin de création ${creationLifePath} (${creationAnimal}) compatible avec une montée en puissance progressive.`);
    }
  }

  if (watchouts.length === 0) {
    watchouts.push('Appliquer la règle des 3 piliers pour éviter d’ouvrir trop de chantiers simultanément.');
  }

  const finalScore = Math.max(50, Math.min(95, score));
  const verdict =
    finalScore >= 82
      ? 'Alignement fort'
      : finalScore >= 70
        ? 'Bon alignement stratégique'
        : 'Alignement exigeant (cadrage recommandé)';

  return {
    entityName: entityName.trim(),
    entityKind,
    pythagorean: calc.pythagorean.reduced,
    chaldean: calc.chaldean.reduced,
    creationLifePath,
    creationAnimal,
    score: finalScore,
    verdict,
    strengths,
    watchouts,
  };
}

// ---------- GUIDE IA CONTEXT BUILDER ----------
export function buildGuideContextSummary(
  activeProfile: ComputedProfile,
  selectedDate: Date,
  todayDate: Date
): string {
  const next7 = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(todayDate, i);
    const c = computeDayForBirthConstant(d, activeProfile.birthConstant);
    return `- ${c.weekdayShort} ${formatFrenchDate(d)} : Jour ${c.displayPersonalDay} (${c.cue.shortTitle}) | Couleurs: ${c.cue.colors.map((x) => x.name).join(', ')} | Trading: ${c.effectiveTradingStatus.toUpperCase()} (${c.effectiveTradingReason})`;
  });

  // Next 3 green trading days
  const nextGreens: string[] = [];
  for (let i = 0; i < 45 && nextGreens.length < 3; i++) {
    const d = addDays(todayDate, i);
    const c = computeDayForBirthConstant(d, activeProfile.birthConstant);
    if (c.effectiveTradingStatus === 'green') {
      nextGreens.push(`${c.weekdayLabel} ${formatFrenchDate(d)} (Jour ${c.displayPersonalDay})`);
    }
  }

  const todayCalc = computeDayForBirthConstant(todayDate, activeProfile.birthConstant);
  const selCalc = computeDayForBirthConstant(selectedDate, activeProfile.birthConstant);

  const lines = [
    `Profil actif : ${activeProfile.raw.fullName} (usage : ${activeProfile.raw.usageName}), né le ${activeProfile.birthDay}/${activeProfile.birthMonth}/${activeProfile.birthYear} (${activeProfile.roadmap.age} ans).`,
    `Numérologie : Chemin de vie ${activeProfile.lifePathDisplay}, Expression ${activeProfile.nameOfficial.pythagorean.reduced} (usage ${activeProfile.nameUsage.pythagorean.reduced}), Âme ${activeProfile.nameOfficial.pythagorean.vowelsReduced}, Personnalité ${activeProfile.nameOfficial.pythagorean.consonantsReduced}, Chaldéen complet ${activeProfile.nameOfficial.chaldean.reduced}, Maturité ${activeProfile.maturityDisplay}, Constante de naissance ${activeProfile.birthConstant}.`,
    `Feuille de route : Cycle actuel = ${activeProfile.roadmap.cycles.find((c) => c.isCurrent)?.name} (${activeProfile.roadmap.cycles.find((c) => c.isCurrent)?.value}), Réalisation actuelle = ${activeProfile.roadmap.pinnacles.find((p) => p.isCurrent)?.label} (${activeProfile.roadmap.pinnacles.find((p) => p.isCurrent)?.value}), Défi majeur = ${activeProfile.roadmap.majorChallenge}${activeProfile.roadmap.nextTransition ? `, Prochaine transition = ${activeProfile.roadmap.nextTransition.summary}` : ''}.`,
    `Dettes karmiques : ${activeProfile.roadmap.karmicDebts.map((k) => `${k.code} (${k.source})`).join(', ') || 'Aucune'}.`,
    `Astrologie : Soleil ${activeProfile.westernSign.name}, Chinois ${activeProfile.chineseAnimal.name} de ${activeProfile.chineseElement} (${activeProfile.chinesePolarity}). Années favorables : ${activeProfile.favorableChineseYears.join(', ')}. Années de vigilance (Clash) : ${activeProfile.vigilanceChineseYears.join(', ')}.`,
  ];

  if (activeProfile.raw.isDefault) {
    lines.push(
      `Thème natal Jonathan (12 avril 1984, 00h04, Montréal) : ${JONATHAN_NATAL_CHART.map((p) => `${p.planet} ${p.sign} ${p.degree}${p.retrograde ? 'R' : ''} (${p.house})`).join(', ')}. Ascendant Sagittaire (régent ésotérique : Terre). Chiromancie : M majeur, Demi-lune, Croix en X, Rascettes asymétriques. Leçon karmique : chiffre 4 manquant.`
    );
  }

  lines.push(
    `Date d’aujourd’hui : ${todayCalc.weekdayLabel} ${formatFrenchDate(todayDate)} — Année personnelle ${todayCalc.personalYear}, Mois personnel ${todayCalc.personalMonth}, Jour personnel ${todayCalc.displayPersonalDay} (${todayCalc.cue.shortTitle}).`,
    `Date affichée à l’écran : ${selCalc.weekdayLabel} ${formatFrenchDate(selectedDate)} — Jour personnel ${selCalc.displayPersonalDay}.`,
    `Prochains 7 jours personnels :\n${next7.join('\n')}`,
    `Prochains feux verts Trading (Mar/Jeu + Jour 4/22, 7 ou 8, hors 23 déc.–3 janv.) : ${nextGreens.join(' · ') || 'Aucun dans les 45 jours'}.`
  );

  return lines.join('\n');
}
