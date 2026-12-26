import { SYNCHRONICITIES } from '../data/profileData';
import {
  addDays,
  calculateNameNumerology,
  formatFrenchDate,
  getCurrentEstWindow,
} from './numerology';
import {
  ComputedProfile,
  buildGuideContextSummary,
  computeDayForBirthConstant,
} from './profileEngine';

const GEMINI_KEY_STORAGE = 'boussole_gemini_api_key_v1';

export function getSavedGeminiKey(): string {
  try {
    return (localStorage.getItem(GEMINI_KEY_STORAGE) ?? '').trim();
  } catch {
    return '';
  }
}

export function saveGeminiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
}

export async function callGeminiDirect(params: {
  apiKey: string;
  message: string;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  activeProfile: ComputedProfile;
  selectedDate: Date;
  todayDate: Date;
}): Promise<string> {
  const { apiKey, message, history, activeProfile, selectedDate, todayDate } = params;
  const contextSummary = buildGuideContextSummary(activeProfile, selectedDate, todayDate);

  const systemInstruction = [
    'Tu es le « Guide IA » personnel intégré à l’application Boussole de Jonathan Brochu.',
    'Style : lucide, direct, concis, bienveillant, en français naturel (tutoiement direct et respectueux comme un coach stratégique personnel).',
    'Philosophie stricte : la numérologie, l’astrologie et la chiromancie sont des grilles de lecture symboliques et d’aide à la décision — jamais du déterminisme magique ni des prédictions financières.',
    'Pour le trading intraday : rappelle toujours que les chiffres filtrent l’état mental (discipline, patience, zéro FOMO), jamais le prix du marché.',
    'Format : réponses courtes et structurées (maximum 150 à 220 mots sauf si une analyse détaillée est demandée), avec 1 conseil concret actionnable quand c’est pertinent. Pas de blabla mystique creux.',
    `\n--- CONTEXTE ACTUEL DE L’APPLICATION ---\n${contextSummary}`,
  ].join('\n');

  const historyLines = history
    .slice(-10)
    .filter((m) => m && m.text.trim().length > 0)
    .map((m) => `${m.role === 'user' ? 'Utilisateur' : 'Guide IA'} : ${m.text.trim().slice(0, 1200)}`)
    .join('\n');

  const fullPrompt = historyLines
    ? `Historique récent de la conversation :\n${historyLines}\n\nNouvelle question de l’utilisateur :\n${message}`
    : message;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
      generationConfig: {
        temperature: 0.55,
        maxOutputTokens: 700,
      },
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    error?: { message?: string };
  };

  if (!res.ok) {
    throw new Error(
      data?.error?.message || 'Clé API Gemini refusée ou quota temporairement atteint.'
    );
  }

  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('')
    .trim();

  if (!text) {
    throw new Error('Réponse Gemini vide. Réessaie dans un instant.');
  }

  return text;
}

export function generateOfflineGuideReply(
  message: string,
  activeProfile: ComputedProfile,
  selectedDate: Date,
  todayDate: Date
): string {
  const q = message.toLowerCase();
  const todayCalc = computeDayForBirthConstant(todayDate, activeProfile.birthConstant);
  const selCalc = computeDayForBirthConstant(selectedDate, activeProfile.birthConstant);

  const next14 = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(todayDate, i);
    return { date: d, calc: computeDayForBirthConstant(d, activeProfile.birthConstant) };
  });

  // 1. Trading & Feux verts
  if (q.includes('trading') || q.includes('feu vert') || q.includes('feux verts') || q.includes('nasdaq') || q.includes('xau') || q.includes('marché')) {
    const nextGreens: string[] = [];
    for (let i = 0; i < 45 && nextGreens.length < 3; i++) {
      const d = addDays(todayDate, i);
      const c = computeDayForBirthConstant(d, activeProfile.birthConstant);
      if (c.effectiveTradingStatus === 'green') {
        nextGreens.push(`• ${c.weekdayLabel} ${formatFrenchDate(d)} — Jour ${c.displayPersonalDay} (${c.cue.shortTitle})`);
      }
    }
    const est = getCurrentEstWindow();
    const statusLabel =
      todayCalc.effectiveTradingStatus === 'green'
        ? 'FEU VERT'
        : todayCalc.effectiveTradingStatus === 'caution'
          ? 'PRUDENCE'
          : 'OFF (Graphiques fermés)';

    return [
      `Statut aujourd’hui (${todayCalc.weekdayLabel} ${formatFrenchDate(todayDate)}, Jour ${todayCalc.displayPersonalDay}) : ${statusLabel}.`,
      `${todayCalc.effectiveTradingReason}`,
      `Horloge actuelle : ${est.estTimeDisplay} — ${est.label}.`,
      '',
      'Tes 3 prochains Feux Verts prioritaires (Mardi/Jeudi + Jours 4/22, 7 ou 8, hors pause 23 déc.–3 janv.) :',
      nextGreens.length > 0 ? nextGreens.join('\n') : '• Aucun créneau optimal détecté sur cette plage.',
      '',
      'Conseil concret : la numérologie filtre ton état nerveux (zéro FOMO, jamais le prix). Maximum 1 à 2 exécutions entre 08 h 00 et 11 h 00 EST, risque fixe 0,5 %–1 %, stop posé dès l’entrée.',
    ].join('\n');
  }

  // 2. Mois à venir & 7 prochains jours
  if (q.includes('mois') || q.includes('semaine') || q.includes('7 prochains')) {
    const preview = next14
      .slice(0, 7)
      .map(
        ({ date, calc }) =>
          `• ${calc.weekdayShort} ${date.getDate()}/${date.getMonth() + 1} — Jour ${calc.displayPersonalDay} : ${calc.cue.shortTitle} (${calc.cue.colors[0]?.name ?? ''})`
      )
      .join('\n');

    return [
      `Tu traverses actuellement une Année personnelle ${todayCalc.personalYear} et un Mois personnel ${todayCalc.personalMonth}.`,
      '',
      'Météo de tes 7 prochains jours :',
      preview,
      '',
      `Vigilance centrale (${activeProfile.raw.usageName}, Chemin ${activeProfile.lifePathDisplay}) : alterne tes poussées d’initiative avec des plages d’ordre méthodique sans surcharger ton système nerveux.`,
      'Conseil concret : bloque dès maintenant tes tâches de fond sur les prochains Jours 4/22, 7 et 8, et garde les Jours 3 et 5 pour la création légère ou le terrain.',
    ].join('\n');
  }

  // 3. Meilleur moment pour agir / négocier / lancer
  if (q.includes('meilleur moment') || q.includes('agir') || q.includes('lancer') || q.includes('négocier') || q.includes('creneaux') || q.includes('créneaux')) {
    const actionDays = next14
      .filter(({ calc }) => ['1', '4/22', '8'].includes(calc.cue.key))
      .slice(0, 4)
      .map(({ date, calc }) => `• ${calc.weekdayLabel} ${formatFrenchDate(date)} (Jour ${calc.displayPersonalDay}) — ${calc.cue.idealFor.slice(0, 2).join(', ')}`);

    const slowDays = next14
      .filter(({ calc }) => ['7', '9', '11/2'].includes(calc.cue.key))
      .slice(0, 3)
      .map(({ date, calc }) => `• ${calc.weekdayShort} ${formatFrenchDate(date)} (Jour ${calc.displayPersonalDay}) — ${calc.cue.shortTitle}`);

    return [
      'Meilleurs créneaux d’offensive et de décision à venir :',
      actionDays.join('\n') || '• Privilégie la préparation méthodique sur les prochains jours.',
      '',
      'Jours pour lever le pied, écouter ou trier :',
      slowDays.join('\n'),
      '',
      'Conseil concret : tranche et négocie en Jour 1 ou 8, structure tes fondations en Jour 4/22, et évite tout engagement impulsif un Jour 5.',
    ].join('\n');
  }

  // 4. Compatibilité
  if (q.includes('compatibil') || q.includes('amour') || q.includes('amitié') || q.includes('partenariat') || q.includes('relation')) {
    return [
      `Lecture relationnelle pour ${activeProfile.raw.usageName} (Chemin ${activeProfile.lifePathDisplay} · ${activeProfile.westernSign.name} · ${activeProfile.chineseAnimal.name} de ${activeProfile.chineseElement}) :`,
      `• Forces d’alliance : loyauté entière, franchise directe et sens aigu de la protection (sous-nombre 2 et Personnalité ${activeProfile.nameOfficial.pythagorean.consonantsReduced}).`,
      `• Alliés naturels Zodiaque chinois : ${activeProfile.chineseAnimal.trineAllies.join(', ')} (Triangle d’affinité) et ${activeProfile.chineseAnimal.secretAlly} (Allié secret). Vigilance avec ${activeProfile.chineseAnimal.clash} qui demande plus de souplesse.`,
      '• Point d’attention : le feu direct exige de la transparence et supporte mal les non-dits, tandis que le 11 capte très vite le stress ambiant.',
      '',
      'Conseil concret : ouvre l’onglet Profil > Compatibilité pour tester une date de naissance ou le nom d’un projet précis.',
    ].join('\n');
  }

  // 5. Finances & offres
  if (q.includes('financ') || q.includes('offre') || q.includes('argent') || q.includes('affaires') || q.includes('4') || q.includes('karmique')) {
    return [
      `Cadrage financier & offres (Année personnelle ${todayCalc.personalYear} · Chemin ${activeProfile.lifePathDisplay}) :`,
      '• Structure avant vitesse : la leçon du 4 invite à bâtir des processus carrés, des grilles tarifaires nettes et un suivi régulier de trésorerie.',
      `• Règle des 3 piliers (${activeProfile.chineseAnimal.name} de ${activeProfile.chineseElement}) : concentre 90 % de ton énergie sur 3 offres ou chantiers rentables maximum plutôt que de multiplier les fronts.`,
      `• Rythme d’exécution : négocie et facture en Jour 8, budgète et planifie en Jour 4/22, analyse tes marges au calme en Jour 7.`,
      '',
      'Conseil concret : écris tes 3 priorités commerciales du trimestre et refuse toute dispersion hors cadre pendant 30 jours.',
    ].join('\n');
  }

  // 6. Synchronicités / chiffres / décodage
  const matchedSync = SYNCHRONICITIES.find((s) =>
    s.code
      .split('/')
      .map((part) => part.trim().toLowerCase())
      .some((code) => code.length >= 3 && q.includes(code))
  );
  if (matchedSync) {
    return [
      `Décodage lucide du repère ${matchedSync.code} — ${matchedSync.title} :`,
      `• Lecture : ${matchedSync.meaning}`,
      `• Réflexe immédiat : ${matchedSync.action}`,
      '',
      `Croisé avec ton Jour personnel ${selCalc.displayPersonalDay} (${selCalc.cue.shortTitle}) : prends 30 secondes pour respirer et vérifier ta vigilance du jour (${selCalc.cue.vigilance}).`,
    ].join('\n');
  }

  if (q.includes('décoder') || q.includes('chiffre') || q.includes('synchronicit') || q.includes('rêve') || q.includes('symbole')) {
    return [
      'Dis-moi le chiffre répété (ex. 11:11, 222, 333, 444, 555, 666, 1001) ou le nom / mot que tu veux analyser.',
      '',
      'Rappel de lecture lucide : une synchronicité chiffrée agit comme une alarme d’attention cognitive pour te ramener dans l’instant présent, jamais comme une superstition.',
      'Conseil concret : réponds simplement avec la suite de chiffres observée ou un nom de projet (ex. « 444 » ou « Agence Kora ») pour obtenir sa lecture directe.',
    ].join('\n');
  }

  // 7. Si l'utilisateur tape un nom court ou un mot à analyser en lettralogie
  if (message.trim().length >= 2 && message.trim().length <= 36 && !message.includes('?')) {
    const calc = calculateNameNumerology(message.trim());
    if (calc.cleaned.length >= 2) {
      return [
        `Signature vibratoire de « ${message.trim()} » :`,
        `• Pythagoricien : Total ${calc.pythagorean.total} → ${calc.pythagorean.reduced} (Élan intime ${calc.pythagorean.vowelsReduced} · Image ${calc.pythagorean.consonantsReduced})`,
        `• Chaldéen (phonétique) : Total ${calc.chaldean.total} → ${calc.chaldean.reduced}`,
        '',
        `Mise en perspective avec ton Jour personnel ${selCalc.displayPersonalDay} (${selCalc.cue.shortTitle}) : idéal aujourd’hui pour ${selCalc.cue.idealFor.slice(0, 2).join(' et ').toLowerCase()}.`,
        'Conseil concret : teste aussi ce nom avec une date de création dans Profil > Compatibilité > Entreprise / Projet.',
      ].join('\n');
    }
  }

  // 8. Réponse stratégique générale basée sur la météo du jour sélectionné
  return [
    `Repère stratégique pour ${selCalc.weekdayLabel} ${formatFrenchDate(selectedDate)} — Jour personnel ${selCalc.displayPersonalDay} (${selCalc.cue.shortTitle}) :`,
    `• Idéal aujourd’hui : ${selCalc.cue.idealFor.join(', ')}.`,
    `• Couleurs d’ancrage : ${selCalc.cue.colors.map((c) => c.name).join(', ')}.`,
    `• Point de vigilance : ${selCalc.cue.vigilance}`,
    `• À éviter : ${selCalc.cue.avoid.join(', ')}.`,
    '',
    `Conseil concret : ${selCalc.cue.ritual}`,
  ].join('\n');
}
