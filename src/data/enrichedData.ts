export interface NatalPlanetEntry {
  planet: string;
  symbol: string;
  sign: string;
  degree: string;
  retrograde: boolean;
  house: string;
  domain: string;
  interpretation: string;
}

export interface ChineseAnimalInfo {
  id: string;
  name: string;
  branch: string;
  trineAllies: string[];
  secretAlly: string;
  clash: string;
  elementBase: string;
  traits: string;
  baseYear: number; // remainder mod 12 anchor (Rat = 1984)
}

export interface WesternSignInfo {
  id: string;
  name: string;
  symbol: string;
  element: 'Feu' | 'Terre' | 'Air' | 'Eau';
  modality: 'Cardinal' | 'Fixe' | 'Mutable';
  dateRange: string;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  oppositeId: string;
  friendsIds: string[];
  traits: string;
}

export interface StudySheet {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  readTime: string;
  lecture: string[];
  keyPoints: string[];
  reflectionPrompt: string;
}

export interface GuideShortcut {
  id: string;
  label: string;
  prompt: string;
}

export const JONATHAN_NATAL_CHART: NatalPlanetEntry[] = [
  {
    planet: 'Soleil',
    symbol: '☉',
    sign: 'Bélier',
    degree: '22°29\'',
    retrograde: false,
    house: 'M4',
    domain: 'Identité & socle intérieur',
    interpretation:
      'Volonté d’initiative et autonomie ancrées dans le besoin de bâtir sa propre sécurité, son foyer et un terrain indépendant où régner sans compromis.',
  },
  {
    planet: 'Lune',
    symbol: '☽',
    sign: 'Vierge',
    degree: '2°30\'',
    retrograde: false,
    house: 'M9',
    domain: 'Émotions & quête de sens',
    interpretation:
      'Le calme émotionnel passe par la compréhension méthodique, l’étude approfondie, l’ordre mental et la capacité à traduire de grandes idées en outils concrets.',
  },
  {
    planet: 'Mercure',
    symbol: '☿',
    sign: 'Taureau',
    degree: '6°54\'',
    retrograde: true,
    house: 'M5',
    domain: 'Pensée & expression créative',
    interpretation:
      'Mental réfléchi, pragmatique et persévérant. La rétrogradation renforce la rumination créative : les meilleures idées mûrissent en silence avant d’être exprimées simplement.',
  },
  {
    planet: 'Vénus',
    symbol: '♀',
    sign: 'Bélier',
    degree: '5°36\'',
    retrograde: false,
    house: 'M4',
    domain: 'Valeurs, liens & esthétique',
    interpretation:
      'Affectivité franche, loyale et sans détour. Attirance pour l’authenticité immédiate, la chaleur domestique et une esthétique nette et affirmée.',
  },
  {
    planet: 'Mars',
    symbol: '♂',
    sign: 'Scorpion',
    degree: '28°16\'',
    retrograde: true,
    house: 'M12',
    domain: 'Énergie, stratégie & endurance',
    interpretation:
      'Réserve d’endurance intense et stratège de l’ombre. La rétrogradation en Maison 12 demande de canaliser la tension en discipline solitaire plutôt qu’en réaction à chaud.',
  },
  {
    planet: 'Jupiter',
    symbol: '♃',
    sign: 'Capricorne',
    degree: '12°41\'',
    retrograde: false,
    house: 'M1',
    domain: 'Expansion & crédibilité',
    interpretation:
      'Croissance bâtie par la crédibilité, la constance et la maîtrise concrète. Présence naturelle qui inspire confiance dès que la structure suit l’ambition.',
  },
  {
    planet: 'Saturne',
    symbol: '♄',
    sign: 'Scorpion',
    degree: '14°50\'',
    retrograde: true,
    house: 'M11',
    domain: 'Rigueur & cercle d’alliés',
    interpretation:
      'Sélectivité élevée dans les amitiés et projets collectifs : peu de liens, mais solides, durables et fondés sur la confiance absolue.',
  },
  {
    planet: 'Uranus',
    symbol: '♅',
    sign: 'Sagittaire',
    degree: '13°31\'',
    retrograde: true,
    house: 'M12',
    domain: 'Intuition & fulgurances',
    interpretation:
      'Éclairs de lucidité soudains dans les temps de recul ou de solitude. Besoin vital de liberté mentale loin des dogmes figés.',
  },
  {
    planet: 'Neptune',
    symbol: '♆',
    sign: 'Capricorne',
    degree: '1°37\'',
    retrograde: true,
    house: 'M1',
    domain: 'Sensibilité & vision concrète',
    interpretation:
      'Perméabilité subtile à l’ambiance extérieure doublée d’un désir de donner une forme tangible, utile et réaliste à ses intuitions.',
  },
  {
    planet: 'Pluton',
    symbol: '♇',
    sign: 'Scorpion',
    degree: '1°11\'',
    retrograde: true,
    house: 'M11',
    domain: 'Transformation & influence',
    interpretation:
      'Lecture perçante des dynamiques de pouvoir dans les groupes. Capacité à régénérer complètement un projet ou un réseau au fil des cycles.',
  },
];

export const CHINESE_ANIMALS: ChineseAnimalInfo[] = [
  {
    id: 'rat',
    name: 'Rat',
    branch: 'Zi',
    trineAllies: ['dragon', 'singe'],
    secretAlly: 'boeuf',
    clash: 'cheval',
    elementBase: 'Eau',
    traits: 'Vivacité d’esprit, flair stratégique, initiative rapide et sens de l’adaptation.',
    baseYear: 1984,
  },
  {
    id: 'boeuf',
    name: 'Bœuf',
    branch: 'Chou',
    trineAllies: ['serpent', 'coq'],
    secretAlly: 'rat',
    clash: 'chevre',
    elementBase: 'Terre',
    traits: 'Constance, fiabilité matérielle, endurance patiente et sens du devoir.',
    baseYear: 1985,
  },
  {
    id: 'tigre',
    name: 'Tigre',
    branch: 'Yin',
    trineAllies: ['cheval', 'chien'],
    secretAlly: 'cochon',
    clash: 'singe',
    elementBase: 'Bois',
    traits: 'Audace, instinct protecteur, élan pionnier et refus de la stagnation.',
    baseYear: 1986,
  },
  {
    id: 'lapin',
    name: 'Lapin',
    branch: 'Mao',
    trineAllies: ['chevre', 'cochon'],
    secretAlly: 'chien',
    clash: 'coq',
    elementBase: 'Bois',
    traits: 'Diplomatie fine, goût de l’harmonie, prudence intuitive et tact relationnel.',
    baseYear: 1987,
  },
  {
    id: 'dragon',
    name: 'Dragon',
    branch: 'Chen',
    trineAllies: ['rat', 'singe'],
    secretAlly: 'coq',
    clash: 'chien',
    elementBase: 'Terre',
    traits: 'Vision d’envergure, magnétisme, ambition créatrice et force motrice.',
    baseYear: 1988,
  },
  {
    id: 'serpent',
    name: 'Serpent',
    branch: 'Si',
    trineAllies: ['boeuf', 'coq'],
    secretAlly: 'singe',
    clash: 'cochon',
    elementBase: 'Feu',
    traits: 'Lucidité silencieuse, sang-froid analytique, profondeur et sens du timing.',
    baseYear: 1989,
  },
  {
    id: 'cheval',
    name: 'Cheval',
    branch: 'Wu',
    trineAllies: ['tigre', 'chien'],
    secretAlly: 'chevre',
    clash: 'rat',
    elementBase: 'Feu',
    traits: 'Mouvement rapide, besoin d’indépendance, intensité directe et impulsivité.',
    baseYear: 1990,
  },
  {
    id: 'chevre',
    name: 'Chèvre',
    branch: 'Wei',
    trineAllies: ['lapin', 'cochon'],
    secretAlly: 'cheval',
    clash: 'boeuf',
    elementBase: 'Terre',
    traits: 'Sensibilité artistique, empathie, recherche de douceur et d’équilibre esthétique.',
    baseYear: 1991,
  },
  {
    id: 'singe',
    name: 'Singe',
    branch: 'Shen',
    trineAllies: ['rat', 'dragon'],
    secretAlly: 'serpent',
    clash: 'tigre',
    elementBase: 'Métal',
    traits: 'Agilité mentale, ingéniosité, humour lucide et résolution rapide de problèmes.',
    baseYear: 1992,
  },
  {
    id: 'coq',
    name: 'Coq',
    branch: 'You',
    trineAllies: ['boeuf', 'serpent'],
    secretAlly: 'dragon',
    clash: 'lapin',
    elementBase: 'Métal',
    traits: 'Précision, franchise directe, sens du détail et rigueur organisationnelle.',
    baseYear: 1993,
  },
  {
    id: 'chien',
    name: 'Chien',
    branch: 'Xu',
    trineAllies: ['tigre', 'cheval'],
    secretAlly: 'lapin',
    clash: 'dragon',
    elementBase: 'Terre',
    traits: 'Loyauté absolue, intégrité morale, vigilance protectrice et fidélité.',
    baseYear: 1994,
  },
  {
    id: 'cochon',
    name: 'Cochon',
    branch: 'Hai',
    trineAllies: ['lapin', 'chevre'],
    secretAlly: 'tigre',
    clash: 'serpent',
    elementBase: 'Eau',
    traits: 'Générosité authentique, persévérance calme, sens du confort et sincérité.',
    baseYear: 1995,
  },
];

export const WESTERN_SIGNS: WesternSignInfo[] = [
  {
    id: 'belier',
    name: 'Bélier',
    symbol: '♈',
    element: 'Feu',
    modality: 'Cardinal',
    dateRange: '21 mars – 19 avr.',
    startMonth: 3,
    startDay: 21,
    endMonth: 4,
    endDay: 19,
    oppositeId: 'balance',
    friendsIds: ['lion', 'sagittaire'],
    traits: 'Élan pionnier, courage direct, franchise et besoin d’agir sans délai.',
  },
  {
    id: 'taureau',
    name: 'Taureau',
    symbol: '♉',
    element: 'Terre',
    modality: 'Fixe',
    dateRange: '20 avr. – 20 mai',
    startMonth: 4,
    startDay: 20,
    endMonth: 5,
    endDay: 20,
    oppositeId: 'scorpion',
    friendsIds: ['vierge', 'capricorne'],
    traits: 'Ancrage sensoriel, constance, valeur concrète et construction patiente.',
  },
  {
    id: 'gemeaux',
    name: 'Gémeaux',
    symbol: '♊',
    element: 'Air',
    modality: 'Mutable',
    dateRange: '21 mai – 20 juin',
    startMonth: 5,
    startDay: 21,
    endMonth: 6,
    endDay: 20,
    oppositeId: 'sagittaire',
    friendsIds: ['balance', 'verseau'],
    traits: 'Curiosité vive, mise en relation, souplesse verbale et rapidité mentale.',
  },
  {
    id: 'cancer',
    name: 'Cancer',
    symbol: '♋',
    element: 'Eau',
    modality: 'Cardinal',
    dateRange: '21 juin – 22 juil.',
    startMonth: 6,
    startDay: 21,
    endMonth: 7,
    endDay: 22,
    oppositeId: 'capricorne',
    friendsIds: ['scorpion', 'poissons'],
    traits: 'Mémoire émotionnelle, protection des proches, intuition et sens du foyer.',
  },
  {
    id: 'lion',
    name: 'Lion',
    symbol: '♌',
    element: 'Feu',
    modality: 'Fixe',
    dateRange: '23 juil. – 22 août',
    startMonth: 7,
    startDay: 23,
    endMonth: 8,
    endDay: 22,
    oppositeId: 'verseau',
    friendsIds: ['belier', 'sagittaire'],
    traits: 'Rayonnement créatif, loyauté noble, confiance et leadership assumé.',
  },
  {
    id: 'vierge',
    name: 'Vierge',
    symbol: '♍',
    element: 'Terre',
    modality: 'Mutable',
    dateRange: '23 août – 22 sept.',
    startMonth: 8,
    startDay: 23,
    endMonth: 9,
    endDay: 22,
    oppositeId: 'poissons',
    friendsIds: ['taureau', 'capricorne'],
    traits: 'Discernement précis, optimisation utile, rigueur analytique et service.',
  },
  {
    id: 'balance',
    name: 'Balance',
    symbol: '♎',
    element: 'Air',
    modality: 'Cardinal',
    dateRange: '23 sept. – 22 oct.',
    startMonth: 9,
    startDay: 23,
    endMonth: 10,
    endDay: 22,
    oppositeId: 'belier',
    friendsIds: ['gemeaux', 'verseau'],
    traits: 'Sens de la mesure, diplomatie, équité relationnelle et goût esthétique.',
  },
  {
    id: 'scorpion',
    name: 'Scorpion',
    symbol: '♏',
    element: 'Eau',
    modality: 'Fixe',
    dateRange: '23 oct. – 21 nov.',
    startMonth: 10,
    startDay: 23,
    endMonth: 11,
    endDay: 21,
    oppositeId: 'taureau',
    friendsIds: ['cancer', 'poissons'],
    traits: 'Intensité lucide, résilience, perception psychologique et transformation.',
  },
  {
    id: 'sagittaire',
    name: 'Sagittaire',
    symbol: '♐',
    element: 'Feu',
    modality: 'Mutable',
    dateRange: '22 nov. – 21 déc.',
    startMonth: 11,
    startDay: 22,
    endMonth: 12,
    endDay: 21,
    oppositeId: 'gemeaux',
    friendsIds: ['belier', 'lion'],
    traits: 'Vision élargie, liberté d’exploration, franchise et quête de sens.',
  },
  {
    id: 'capricorne',
    name: 'Capricorne',
    symbol: '♑',
    element: 'Terre',
    modality: 'Cardinal',
    dateRange: '22 déc. – 19 janv.',
    startMonth: 12,
    startDay: 22,
    endMonth: 1,
    endDay: 19,
    oppositeId: 'cancer',
    friendsIds: ['taureau', 'vierge'],
    traits: 'Maîtrise stratégique, patience structurelle, responsabilité et long terme.',
  },
  {
    id: 'verseau',
    name: 'Verseau',
    symbol: '♒',
    element: 'Air',
    modality: 'Fixe',
    dateRange: '20 janv. – 18 fév.',
    startMonth: 1,
    startDay: 20,
    endMonth: 2,
    endDay: 18,
    oppositeId: 'lion',
    friendsIds: ['gemeaux', 'balance'],
    traits: 'Indépendance d’esprit, innovation, vision systémique et recul objectif.',
  },
  {
    id: 'poissons',
    name: 'Poissons',
    symbol: '♓',
    element: 'Eau',
    modality: 'Mutable',
    dateRange: '19 fév. – 20 mars',
    startMonth: 2,
    startDay: 19,
    endMonth: 3,
    endDay: 20,
    oppositeId: 'vierge',
    friendsIds: ['cancer', 'scorpion'],
    traits: 'Empathie fine, imagination synthétique, réceptivité et lâcher-prise.',
  },
];

export const STUDY_SHEETS: StudySheet[] = [
  {
    id: 'maitres_nombres',
    code: 'F1',
    title: 'Maîtres Nombres (11 / 22 / 33)',
    subtitle: 'Comprendre la double tension sans mythologie excessive',
    readTime: '4 min',
    lecture: [
      'Un Maître Nombre (11/2, 22/4 ou 33/6) ne confère aucun statut supérieur : il signale une intensité vibratoire plus élevée qui oscille en permanence entre son potentiel haut et sa base réduite (2, 4 ou 6).',
      'Le 11/2 allie une perception rapide des signaux faibles à une sensibilité nerveuse marquée. Sans hygiène mentale et ancrage physique, il bascule en doute, surcharge ou hyper-réactivité émotionnelle.',
      'Le 22/4 (présent dans l’année 1984) associe une vision d’ensemble à la capacité d’exécuter concrètement dans la durée. Le 33/6 incarne la transmission bienveillante et la responsabilité envers un collectif, à condition d’éviter le sacrifice de soi.',
    ],
    keyPoints: [
      'Toujours lire un Maître Nombre avec sa base (11/2, 22/4, 33/6) : la base est le socle de stabilité.',
      'En période de fatigue, revenir volontairement aux qualités simples de la base (écoute calme pour le 2, méthode pas-à-pas pour le 4).',
      'Le potentiel d’un Maître Nombre se mesure dans les résultats concrets, jamais dans l’intention seule.',
    ],
    reflectionPrompt: 'Comment je reconnais quand mon 11/2 passe en surcharge nerveuse, et quelle habitude me ramène vite au calme ?',
  },
  {
    id: 'annees_pers_univ',
    code: 'F2',
    title: 'Années personnelles vs universelles',
    subtitle: 'Croiser le climat collectif et votre propre horloge de 9 ans',
    readTime: '4 min',
    lecture: [
      'L’Année universelle (somme réduite de l’année civile, par exemple 2026 = 2+0+2+6 = 10 → 1) décrit l’ambiance collective : nouveaux départs, accélération ou clôture globale.',
      'L’Année personnelle (Année universelle + constante de naissance, 7 pour un 12 avril) indique votre propre saison intérieure. En 2026, un climat collectif 1 rencontre votre Année personnelle 8 : l’élan extérieur soutient une consolidation matérielle, financière et exécutive.',
      'Les transitions d’année personnelle ne sont pas des coupures sèches au 1er janvier : elles s’installent graduellement entre l’automne précédent et la date d’anniversaire.',
    ],
    keyPoints: [
      'Année universelle = décor extérieur ; Année personnelle = rôle stratégique à jouer cette année.',
      '2026 (Année 8) : arbitrage concret, discipline, gestion serrée du risque.',
      '2027 (Année 9 + transition 3e Réalisation en 5 dès avril) : élagage des dossiers obsolètes et ouverture vers plus de liberté.',
    ],
    reflectionPrompt: 'Qu’est-ce que je veux consolider proprement en Année 8 avant la grande phase de tri de 2027 ?',
  },
  {
    id: 'cycles_chinois_clashs',
    code: 'F3',
    title: 'Cycles chinois & Clashs',
    subtitle: 'Alliés, oppositions frontales et pilotage d’une année de Clash',
    readTime: '5 min',
    lecture: [
      'La roue chinoise fonctionne par interactions géométriques : chaque animal possède deux alliés de triangle (San He — pour le Rat : Dragon et Singe), un ami secret (Liu He — pour le Rat : le Bœuf) et un signe opposé à 180° appelé Clash (pour le Rat : le Cheval).',
      'Une année de Clash (comme 2026, année du Cheval, face au Rat de Bois 1984) n’annonce pas la malchance : elle crée un frottement d’accélération qui pousse au mouvement, aux ajustements rapides et à la remise en question des habitudes rigides.',
      'Le meilleur levier en année de Clash consiste à choisir soi-même les changements utiles (trier, voyager, moderniser un outil, réduire la dispersion) plutôt que de subir la précipitation.',
    ],
    keyPoints: [
      'Alliés du Rat : Bœuf (soutien concret), Dragon (expansion), Singe (agilité).',
      'Années favorables clés : 2028 (Singe), 2032 (Rat), 2033 (Bœuf), 2036 (Dragon).',
      'Années de vigilance (Clash Cheval) : 2026, 2038, 2050 — privilégier la patience, des marges de sécurité et zéro décision impulsive.',
    ],
    reflectionPrompt: 'Quel changement constructif puis-je initier volontairement cette année pour canaliser l’énergie du Clash Cheval ?',
  },
  {
    id: 'observation_lucide',
    code: 'F4',
    title: 'Règles d’observation lucide',
    subtitle: 'Utiliser les cycles comme boussole sans tomber dans la superstition',
    readTime: '3 min',
    lecture: [
      'Une grille symbolique n’a de valeur que si elle améliore la qualité de vos décisions réelles. Elle sert à préparer le terrain, nommer un biais mental récurrent et choisir le bon rythme d’action.',
      'Règle d’or : on observe d’abord les faits concrets (repos, calendrier économique, trésorerie, contexte relationnel), puis on croise avec la météo personnelle pour affiner le tempo et le niveau de vigilance.',
      'Le bilan du soir en un clic (Positif / Neutre / Exigeant) permet au fil des mois de vérifier objectivement quels jours personnels vous réussissent le mieux.',
    ],
    keyPoints: [
      'Jamais de fatalisme : un jour de vigilance reste pleinement productif si on ajuste le rythme.',
      'En trading, le filtre sert exclusivement à protéger le mental contre l’impatience Bélier et le FOMO.',
      'Privilégier la règle des 3 piliers (Rat de Bois) : mieux vaut avancer 3 projets solides que disperser son énergie sur 10 pistes.',
    ],
    reflectionPrompt: 'Quelles corrélations concrètes ai-je observées cette semaine entre mon Jour personnel et mon niveau réel de calme ?',
  },
];

export const GUIDE_SHORTCUTS: GuideShortcut[] = [
  {
    id: 'month',
    label: 'Mon mois à venir',
    prompt: 'Fais-moi un résumé clair et stratégique de mon mois personnel actuel et des 7 prochains jours : priorités et vigilances clés.',
  },
  {
    id: 'act',
    label: 'Meilleur moment pour agir',
    prompt: 'Parmi mes 7 prochains jours personnels, quels sont les meilleurs créneaux pour lancer une action importante ou négocier, et quand lever le pied ?',
  },
  {
    id: 'compat',
    label: 'Compatibilité',
    prompt: 'Comment lire au mieux la compatibilité avec mon profil (11/2, Soleil Bélier, Lune Vierge, Rat de Bois) en amour, amitié ou partenariat ?',
  },
  {
    id: 'finance',
    label: 'Profil financier & offres',
    prompt: 'À la lumière de mon Année personnelle 8, de ma leçon karmique du 4 et de Jupiter en Capricorne (M1), comment structurer mes finances et mes offres cette année ?',
  },
  {
    id: 'trading',
    label: 'Mes prochains feux verts Trading',
    prompt: 'Quels sont mes prochains feux verts Trading selon mon filtre strict (Mardi/Jeudi + Jours 4/22, 7 ou 8 + hors pause des fêtes) et quel rappel mental garder en tête ?',
  },
  {
    id: 'decode',
    label: 'Décoder un chiffre ou un rêve',
    prompt: 'Aide-moi à décoder de façon lucide et concrète une synchronicité chiffrée ou un symbole récent (demande-moi lequel je viens de voir).',
  },
];

export const LETTRALOGIE_PRESETS = [
  'Jonathan Joseph Brochu',
  'Jonathan Brochu',
  'Du Cœur',
  'HumanCore',
  'Agence Kora',
];
