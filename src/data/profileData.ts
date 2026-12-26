export interface ColorSwatch {
  name: string;
  hex: string;
  border?: boolean;
  usage: string;
}

export type TradingStatus = 'green' | 'caution' | 'off';

export interface DailyCueProfile {
  key: '1' | '11/2' | '3' | '4/22' | '5' | '6' | '7' | '8' | '9';
  label: string;
  shortTitle: string;
  subtitle: string;
  colors: ColorSwatch[];
  idealFor: string[];
  vigilance: string;
  avoid: string[];
  energyLevel: number;
  ritual: string;
  prepTomorrow: string;
  astroNote: string;
  luckyNumbers: string[];
  tradingStatus: TradingStatus;
  tradingStatusLabel: string;
  tradingRule: string;
  defaultPriorities: string[];
}

export interface CycleYear {
  year: number;
  personalYear: number;
  title: string;
  formula: string;
  theme: string;
}

export interface InclusionEntry {
  digit: number;
  frequency: number;
  letters: string;
  interpretation: string;
  isKarmicLesson?: boolean;
}

export interface SynchronicityItem {
  code: string;
  title: string;
  meaning: string;
  action: string;
}

export interface PalmMark {
  id: 'm_majeur' | 'demi_lune' | 'croix_x' | 'rascettes';
  title: string;
  location: string;
  interpretation: string;
  connection: string;
}

export interface CrossSynthesisItem {
  theme: string;
  numerology: string;
  astrology: string;
  palmistry: string;
}

export const GENERATED_ASSETS = {
  heroCelestial: '/src/assets/images/cue_hero_celestial_1798244458906.jpg',
  tradingDesk: '/src/assets/images/trading_discipline_desk_1798244460619.jpg',
  armillaryPlate: '/src/assets/images/astrology_armillary_plate_1798244460788.jpg',
};

export const IDENTITY_PROFILE = {
  officialName: 'Jonathan Joseph Brochu',
  usageName: 'Jonathan Brochu',
  birthDateDisplay: '12 avril 1984',
  birthTimeRange: '00 h 04 – 00 h 08',
  birthConstant: 7,
  birthDay: 12,
  birthMonth: 4,
  birthYear: 1984,
  methodologyNote:
    'L’analyse combinée de ces référentiels traditionnels (chiromancie, astrologie, numérologie) ne constitue en aucun cas une projection figée ou déterministe. Ces systèmes d’observation fonctionnent comme un miroir symbolique et typologique pour mettre en relief les forces motrices, clarifier les automatismes cognitifs et identifier proactivement les pièges récurrents (précipitation, surcharge mentale, suranalyse).',
};

export const PYTHAGOREAN_TABLE: Record<number, string[]> = {
  1: ['A', 'J', 'S'],
  2: ['B', 'K', 'T'],
  3: ['C', 'L', 'U'],
  4: ['D', 'M', 'V'],
  5: ['E', 'N', 'W'],
  6: ['F', 'O', 'X'],
  7: ['G', 'P', 'Y'],
  8: ['H', 'Q', 'Z'],
  9: ['I', 'R'],
};

export const CHALDEAN_TABLE: Record<number, string[]> = {
  1: ['A', 'I', 'J', 'Q', 'Y'],
  2: ['B', 'K', 'R'],
  3: ['C', 'G', 'L', 'S'],
  4: ['D', 'M', 'T'],
  5: ['E', 'H', 'N', 'X'],
  6: ['U', 'V', 'W'],
  7: ['O', 'Z'],
  8: ['F', 'P'],
};

export const BIRTH_NUMBERS = [
  {
    title: 'Jour de naissance',
    value: '12 / 3',
    formula: '1 + 2 = 3',
    description:
      'Énergie de communication, créativité, aisance verbale et sens de la reformulation. Aptitude naturelle à vulgariser des concepts complexes avec un recul optimiste.',
  },
  {
    title: 'Mois de naissance',
    value: '4',
    formula: 'Avril (4)',
    description:
      'Besoin fondamental d’ancrage, de cadre méthodique, de sécurité matérielle et de processus solides.',
  },
  {
    title: 'Année de naissance',
    value: '22 / 4',
    formula: '1 + 9 + 8 + 4 = 22/4',
    description:
      'Maître Nombre 22 (réduit en 4), le grand bâtisseur : capacité à allier vision macroscopique et sens pratique pour exécuter des œuvres de grande envergure.',
  },
  {
    title: 'Chemin de vie',
    value: '11 / 2',
    formula: '12 + 4 + 22 = 38 → 11/2 (linéaire 29 → 11/2)',
    description:
      'Canal intuitif et visionnaire doté d’une perception psychologique perçante et d’une sensibilité nerveuse élevée, appuyé sur la base du 2 (diplomatie, écoute, arbitrage). Défi : réguler l’hyperémotivité et la surcharge mentale.',
  },
];

export const NAME_PARTS_PYTHAGOREAN = [
  {
    part: 'JONATHAN',
    total: '29 → 11/2',
    totalCalc: '1+6+5+1+2+8+1+5',
    vowels: '8 (O=6, A=1, A=1)',
    consonants: '21 → 3 (J=1, N=5, T=2, H=8, N=5)',
  },
  {
    part: 'JOSEPH',
    total: '28 → 10 → 1',
    totalCalc: '1+6+1+5+7+8',
    vowels: '11/2 (O=6, E=5)',
    consonants: '17 → 8 (J=1, S=1, P=7, H=8)',
  },
  {
    part: 'BROCHU',
    total: '31 → 4',
    totalCalc: '2+9+6+3+8+3',
    vowels: '9 (O=6, U=3)',
    consonants: '22/4 (B=2, R=9, C=3, H=8)',
  },
];

export const OFFICIAL_VS_USAGE = [
  {
    aspect: 'Expression (total)',
    official: '88 → 16/7',
    officialMeaning:
      'Esprit critique, rigueur intellectuelle, quête de vérité. Affranchissement des fausses certitudes pour rebâtir une compréhension solide et lucide du réel.',
    usage: '60 → 6',
    usageMeaning:
      'Renforce le rôle de conciliateur, le sens du service, le conseil et la cohésion d’équipe.',
  },
  {
    aspect: 'Élan de l’âme (voyelles)',
    official: '28 → 10 → 1',
    officialMeaning:
      'Motivation profonde orientée vers l’indépendance, le leadership direct, l’esprit pionnier et l’autonomie d’action.',
    usage: '17 → 8',
    usageMeaning:
      'Aspiration intérieure teintée d’ambition pragmatique, d’efficacité stratégique et de maîtrise matérielle.',
  },
  {
    aspect: 'Personnalité (consonnes)',
    official: '60 → 6',
    officialMeaning:
      'Perception sociale axée sur la bienveillance, la fiabilité, le sens des responsabilités et la protection de son entourage.',
    usage: '43 → 7',
    usageMeaning:
      'Allure extérieure plus réservée, analytique, observatrice et posée.',
  },
  {
    aspect: 'Nombre de maturité',
    official: '18 → 9',
    officialMeaning:
      'Chemin de vie (11) + Expression (7) = 18 → 9. Seconde moitié de vie orientée vers la vision humaniste, la synthèse et la transmission du savoir.',
    usage: '—',
    usageMeaning: 'Calculé sur le nom d’état civil complet.',
  },
];

export const CHALDEAN_BREAKDOWN = [
  {
    label: 'JONATHAN',
    equation: '1+7+5+1+4+5+1+5 = 29 → 11/2',
    meaning: 'Transcendance des épreuves par le développement d’une intuition et d’une force morale acérées.',
  },
  {
    label: 'JOSEPH',
    equation: '1+7+3+5+8+5 = 29 → 11/2',
    meaning: 'Renforce la récurrence vibratoire du Maître Nombre 11 dans l’état civil.',
  },
  {
    label: 'BROCHU',
    equation: '2+2+7+3+5+6 = 25 → 7',
    meaning: 'Expérience vécue, lucidité acquise sur le terrain et discernement face aux illusions.',
  },
  {
    label: 'Nom d’usage (Jonathan Brochu)',
    equation: '29 + 25 = 54 → 9',
    meaning: 'Rayonnement altruiste, compréhension des systèmes humains, posture de guide orienté vers l’universalité.',
  },
  {
    label: 'Nom complet (état civil)',
    equation: '29 + 29 + 25 = 83 → 11/2',
    meaning: 'Confirmation récurrente du Maître Nombre 11 : posture de catalyseur d’idées, d’inspiration et d’éclairage.',
  },
];

export const INCLUSION_GRID: InclusionEntry[] = [
  {
    digit: 1,
    frequency: 5,
    letters: 'A (3), J (2)',
    interpretation: 'Forte affirmation de soi, initiative, impulsion motrice.',
  },
  {
    digit: 2,
    frequency: 2,
    letters: 'B (1), T (1)',
    interpretation: 'Capacité d’association et médiation présente.',
  },
  {
    digit: 3,
    frequency: 2,
    letters: 'C (1), U (1)',
    interpretation: 'Expression fluide et créative.',
  },
  {
    digit: 4,
    frequency: 0,
    letters: 'Aucune',
    interpretation:
      'Leçon karmique (manque) : défi de structuration, d’autodiscipline régulière et d’ancrage méthodologique à consolider consciemment.',
    isKarmicLesson: true,
  },
  {
    digit: 5,
    frequency: 3,
    letters: 'E (1), N (2)',
    interpretation: 'Adaptabilité, besoin de renouveau et flexibilité mentale.',
  },
  {
    digit: 6,
    frequency: 3,
    letters: 'O (3)',
    interpretation: 'Sens moral, écoute et sens du collectif développés.',
  },
  {
    digit: 7,
    frequency: 1,
    letters: 'P (1)',
    interpretation: 'Discrétion, réflexion intérieure.',
  },
  {
    digit: 8,
    frequency: 3,
    letters: 'H (3)',
    interpretation: 'Autorité naturelle, rapport concret aux forces matérielles.',
  },
  {
    digit: 9,
    frequency: 1,
    letters: 'R (1)',
    interpretation: 'Empathie, sensibilité aux contextes globaux.',
  },
];

export const TRIAD_369 = [
  {
    pole: '3',
    title: 'Conception & Émergence',
    description:
      'L’étincelle intellectuelle, la créativité, l’énonciation claire de l’intention et la définition du concept.',
  },
  {
    pole: '6',
    title: 'Organisation & Médiation',
    description:
      'L’ajustement aux réalités d’équipe, l’équilibre éthique, l’harmonie des ressources et le soin apporté à la structure.',
  },
  {
    pole: '9',
    title: 'Clôture & Élévation',
    description:
      'L’aboutissement intégral, l’intégration des retours, la fin de cycle et la diffusion à grande échelle.',
  },
];

export const ENNEAGRAM_BRIDGE =
  'L’Ennéagramme examine les motivations profondes, les mécanismes de défense et les blessures de l’ego. Là où la numérologie met en lumière les dynamiques de cycles temporels et les forces archétypales, l’Ennéagramme explicite le fonctionnement psychologique sous stress ou intégration, fournissant un ancrage comportemental complémentaire.';

export const SYNCHRONICITIES: SynchronicityItem[] = [
  {
    code: '11:11',
    title: 'Recentrage mental',
    meaning: 'Signal de recentrage mental : congruence entre pensée, intention et posture d’action.',
    action: 'Vérifier que l’action immédiate correspond à la priorité réelle.',
  },
  {
    code: '222',
    title: 'Patience active',
    meaning: 'Préserver l’équilibre relationnel et respecter la maturation temporelle.',
    action: 'Rester diplomatique et laisser le processus mûrir sans forcer.',
  },
  {
    code: '333',
    title: 'Clarification verbale',
    meaning: 'Clarifier sa communication verbale et aligner ses choix avec son authenticité intérieure.',
    action: 'Formuler l’idée simplement et éviter la dispersion.',
  },
  {
    code: '444',
    title: 'Pragmatisme & fondations',
    meaning: 'Revenir à l’ancrage matériel, vérifier les fondations et organiser le travail quotidien.',
    action: 'Revenir à la liste structurée et vérifier les détails de base.',
  },
  {
    code: '555',
    title: 'Transition ou pivot',
    meaning: 'Adapter sa trajectoire en acceptant le mouvement sans résistance stérile.',
    action: 'Accueillir le changement avec calme, éviter les réactions impulsives.',
  },
  {
    code: '666',
    title: 'Surcharge intellectuelle',
    meaning: 'Alerte sur la surcharge intellectuelle et la rumination mentale.',
    action: 'Quitter les ruminations pour réinvestir le corps et l’action concrète.',
  },
  {
    code: '1001',
    title: 'Fermeture & ouverture',
    meaning: 'Fermeture définitive d’un processus et ouverture d’une phase inédite.',
    action: 'Boucler ce qui traîne avant d’engager une nouvelle direction.',
  },
];

export const CYCLE_TIMELINE: CycleYear[] = [
  {
    year: 2019,
    personalYear: 1,
    formula: '(2+0+1+9 = 12 → 3) + 7 = 10 → 1',
    title: 'Début du cycle actuel',
    theme: 'Impulsions, décisions fondatrices et nouveaux départs.',
  },
  {
    year: 2020,
    personalYear: 2,
    formula: '(2+0+2+0 = 4) + 7 = 11/2',
    title: 'Coopération & ajustement',
    theme: 'Maturation, écoute et rééquilibrage des relations et partenariats.',
  },
  {
    year: 2021,
    personalYear: 3,
    formula: '(2+0+2+1 = 5) + 7 = 12 → 3',
    title: 'Expression & créativité',
    theme: 'Ouverture relationnelle, communication et expérimentation d’idées.',
  },
  {
    year: 2022,
    personalYear: 4,
    formula: '(2+0+2+2 = 6) + 7 = 13 → 4',
    title: 'Construction des bases',
    theme: 'Structure, discipline méthodologique et consolidation du socle.',
  },
  {
    year: 2023,
    personalYear: 5,
    formula: '(2+0+2+3 = 7) + 7 = 14 → 5',
    title: 'Mouvement & pivot',
    theme: 'Changements de rythme, liberté d’adaptation et nouveaux horizons.',
  },
  {
    year: 2024,
    personalYear: 6,
    formula: '(2+0+2+4 = 8) + 7 = 15 → 6',
    title: 'Responsabilités & harmonie',
    theme: 'Équilibre personnel/professionnel, engagement et cohérence esthétique.',
  },
  {
    year: 2025,
    personalYear: 7,
    formula: '(2+0+2+5 = 9) + 7 = 16 → 7',
    title: 'Recul & lucidité',
    theme: 'Analyse de fond, bilan intellectuel, affinement stratégique.',
  },
  {
    year: 2026,
    personalYear: 8,
    formula: '(2+0+2+6 = 10 → 1) + 7 = 8',
    title: 'Consolidation matérielle',
    theme: 'Puissance d’action, arbitrage financier, récolte des efforts et discipline exécutive.',
  },
  {
    year: 2027,
    personalYear: 9,
    formula: '(2+0+2+7 = 11 → 2) + 7 = 9',
    title: 'Conclusion & élagage',
    theme: 'Inventaire global, libération des projets obsolètes, transition charnière à maturité dès avril 2027.',
  },
  {
    year: 2028,
    personalYear: 1,
    formula: '(2+0+2+8 = 12 → 3) + 7 = 10 → 1',
    title: 'Nouveau macro-cycle de 9 ans',
    theme: 'Réinitialisation complète des objectifs sur des bases assainies.',
  },
];

export const ASTROLOGY_WESTERN = [
  {
    point: 'Soleil',
    sign: 'Bélier',
    mode: 'Feu · Cardinal',
    functionDesc:
      'Volonté d’initiative, courage, autonomie et authenticité directe. Recherche d’honnêteté sans faux-semblants et de respect professionnel.',
    vigilance: 'Impatience, besoin de gratifications rapides, réactions impulsives à chaud.',
    rays: [
      'Rayon 1 (Volonté / Pouvoir) : puissance de commencement, capacité à trancher et tracer une voie neuve.',
      'Rayon 7 (Ordre cérémoniel / Manifestation) : aptitude à faire descendre les formes-pensées dans la structure physique.',
    ],
  },
  {
    point: 'Lune',
    sign: 'Vierge',
    mode: 'Terre · Mutable',
    functionDesc:
      'Sécurité émotionnelle par la méthode, le discernement, le service utile et l’optimisation concrète.',
    vigilance: 'Tendance à l’autocritique, perfectionnisme paralysant, rumination analytique.',
    rays: [
      'Rayon 2 (Amour-Sagesse) : soin minutieux apporté à l’assimilation et à la maturation de la conscience au cœur de la forme.',
      'Rayon 6 (Dévotion / Idéalisme) : engagement loyal envers le perfectionnement et le service rendu avec abnégation.',
    ],
  },
  {
    point: 'Ascendant',
    sign: 'Sagittaire',
    mode: 'Feu · Mutable',
    functionDesc:
      'Posture naturelle portée vers l’exploration, l’apprentissage, la quête de sens et la transmission libre.',
    vigilance: 'Dispersion intellectuelle, tendance à négliger les contraintes immédiates.',
    rays: [
      'Rayon 4 (Harmonie par le conflit) : intégration des polarités entre vision idéale et réalité quotidienne.',
      'Rayon 5 (Connaissance concrète / Recherche de vérité) : rigueur d’investigation et discernement logique.',
      'Rayon 6 (Aspiration / Vision) : élan orienté vers un but noble.',
    ],
  },
];

export const ASTROLOGY_COMBINED_DYNAMICS = [
  {
    title: 'Dualité Feu / Terre',
    text: 'L’élan visionnaire du double Feu (Bélier et Sagittaire) confère l’impulsion motrice, la hardiesse et l’instinct d’entreprendre. Ce moteur d’action est canalisé et rendu pérenne par la Lune en Vierge, qui fournit la rigueur logistique, l’organisation méticuleuse et l’ancrage pragmatique.',
  },
  {
    title: 'Relations et cadre professionnel',
    text: 'Ce profil requiert une clarté absolue, une liberté d’organisation et des rapports transparents. Les hiérarchies arbitraires, les faux-semblants et l’inertie bureaucratique génèrent un épuisement rapide.',
  },
  {
    title: 'Rythmes d’équilibre',
    text: 'Fonctionnement optimal par cycles alternés : périodes d’offensive et de déploiement d’idées (Feu), suivies de phases d’assimilation, de tri, d’analyse et de mise en ordre (Terre).',
  },
];

export const THREE_CROSSES = [
  {
    cross: 'Croix Mutable',
    signs: 'Sagittaire, Vierge',
    stage: 'Stade de l’expérience : apprentissage par l’expérimentation, ajustements perpétuels et adaptation pragmatique aux circonstances terrestres.',
  },
  {
    cross: 'Croix Fixe',
    signs: 'Points d’intégration',
    stage: 'Stade de l’épreuve : réorientation de la volonté, stabilité face aux tourments émotionnels et alignement durable sur la vision choisie.',
  },
  {
    cross: 'Croix Cardinale',
    signs: 'Bélier',
    stage: 'Stade de l’initiation : action initiée à partir du dessein spirituel, commandement conscient au service du Tout.',
  },
];

export const CHINESE_ASTROLOGY = {
  sign: 'Rat de Bois',
  year: 1984,
  polarity: 'Yang',
  ratDesc:
    'Premier signe du zodiaque, emblème de renouveau et d’initiative. Vive acuité d’esprit, curiosité infatigable, sens aigu des relations humaines et grande capacité d’adaptation face aux imprévus.',
  woodDesc:
    'Associé au printemps, à la croissance organique et à l’expansion constructive. Valeurs de rectitude, inclination pour les œuvres collectives pérennes et progression éthique.',
  strengths:
    'Capacité à lancer des projets ex nihilo, sens aigu de l’observation des dynamiques de groupe, polyvalence opérationnelle et grande débrouillardise pratique.',
  vigilance:
    'Tendance à disperser son attention sur une multiplicité de fronts par crainte de manquer une opportunité, nervosité sous-jacente face aux délais d’attente.',
  keyRule:
    'Règle des trois piliers fondamentaux : concentrer son attention sur un nombre restreint de projets majeurs pour prévenir la fragmentation et développer des racines solides.',
};

export const PALMISTRY_HANDS = {
  left: {
    title: 'Main gauche (côté montre)',
    role: 'Potentiel inné & force instinctive',
    summary:
      'Héritage fondamental, prédispositions de naissance, énergie pulsionnelle et réservoir intérieur disponible dès l’origine.',
    dynamic: 'Agit comme le moteur inconscient et la réserve brute d’endurance.',
    wristLine:
      'Rascette courbée : intensité d’engagement émotionnel et vital où l’investissement personnel se fait sans demi-mesure.',
    sensory: 'Sensation marquée d’ancrage et de force musculaire.',
  },
  right: {
    title: 'Main droite (sans montre)',
    role: 'Action consciente & agilité stratégique',
    summary:
      'Parcours acquis, ajustements rationnels, autonomie forgée au fil des choix et précision technique dans la vie d’adulte.',
    dynamic: 'Sert d’outil d’exécution, canalisant la force innée en habileté opérationnelle.',
    wristLine:
      'Rascette régulière et horizontale : structure stable, cadre discipliné et maîtrise progressive du temps.',
    sensory: 'Agilité et motricité fine accrues (droitier au quotidien, écriture ambidextre durant l’enfance).',
  },
};

export const PALM_MARKS: PalmMark[] = [
  {
    id: 'm_majeur',
    title: 'Le « M » majeur',
    location: 'Centre de la paume (lignes de Vie, Tête, Cœur et Destinée)',
    interpretation:
      'Esprit d’initiative marqué, indépendance face aux conventions, logique entrepreneuriale et disposition naturelle à forger son propre chemin.',
    connection: 'Résonne avec le Soleil en Bélier, le Rat de Bois et l’Élan de l’âme 1.',
  },
  {
    id: 'demi_lune',
    title: 'La demi-lune',
    location: 'Arche continue formée par la jonction des deux lignes de cœur (paumes unies)',
    interpretation:
      'Loyauté rigoureuse, authenticité dans les liens, rejet naturel de l’artifice et attachement profond réservé à un cercle restreint.',
    connection: 'Confirme le sous-nombre 2 (au sein du 11/2) et la Personnalité 6.',
  },
  {
    id: 'croix_x',
    title: 'La croix en « X »',
    location: 'Espace médian entre la ligne de tête et la ligne de cœur',
    interpretation:
      'Lucidité psychologique, flair intuitif rapide, propension à l’introspection méthodique et détection immédiate des motivations sous-jacentes.',
    connection: 'Fait écho au Chemin de vie 11/38 et à l’Expression 16/7.',
  },
  {
    id: 'rascettes',
    title: 'Les rascettes asymétriques',
    location: 'Lignes de poignet (courbe à gauche, droites et stables à droite)',
    interpretation:
      'Polarité motrice : transformation continue d’une pulsion innée puissante en une capacité d’action cadrée, organisée et pragmatique.',
    connection: 'Relie la dynamique Feu (Bélier/Sagittaire) à la Terre (Lune Vierge / leçon du 4).',
  },
];

export const CROSS_SYNTHESIS: CrossSynthesisItem[] = [
  {
    theme: 'Intuition lucide & sens du réel',
    numerology: 'Chemin de vie 11/38 (signaux faibles) filtré par l’Expression 16/7 (lucidité).',
    astrology: 'Ascendant Sagittaire (régent ésotérique : la Terre) + Lune en Vierge méthodique.',
    palmistry: 'Croix mystique en « X » relayée par une main droite agile orientée exécution.',
  },
  {
    theme: 'Autonomie & esprit pionnier',
    numerology: 'Élan de l’âme 1 soutenu par la présence du chiffre 1 cinq fois dans l’identité.',
    astrology: 'Soleil en Bélier + Rat de Bois (audace, rapidité et autonomie opérationnelle).',
    palmistry: 'Le « M » central matérialise le besoin de diriger ses projets sans schéma prédéfini.',
  },
  {
    theme: 'Profondeur relationnelle & loyauté',
    numerology: 'Assise du sous-nombre 2 (11/2) et vibration 6 de la Personnalité.',
    astrology: 'Polarités de Feu (Bélier/Sagittaire) exigeant une transparence totale.',
    palmistry: 'Demi-lune formée par les lignes de cœur : engagement entier, sélectif et sans duplicité.',
  },
  {
    theme: 'Défi commun à maîtriser',
    numerology: 'Intégrer la leçon du 4 (méthode, patience) et décharger la tension nerveuse du 11.',
    astrology: 'Réguler la friction entre urgence Bélier et perfectionnisme Lune en Vierge.',
    palmistry: 'Canaliser la force brute de la main gauche vers la rigueur stratégique à droite.',
  },
];

export const DAILY_CUE_GRID: Record<DailyCueProfile['key'], DailyCueProfile> = {
  '1': {
    key: '1',
    label: 'Jour 1',
    shortTitle: 'Initiative & élan',
    subtitle: 'Trancher, lancer et ouvrir la voie',
    colors: [
      { name: 'Rouge', hex: '#B33939', usage: 'Accent fort ou vêtement d’action' },
      { name: 'Bordeaux', hex: '#6D213C', usage: 'Présence posée et déterminée' },
      { name: 'Orange', hex: '#D97724', usage: 'Dynamique créative et énergie matinale' },
    ],
    idealFor: ['Lancer', 'Appeler', 'Trancher', 'Prendre l’initiative', 'Visites terrain'],
    vigilance: 'Impatience Bélier amplifiée : risque de couper la parole ou pousser trop fort.',
    avoid: ['Attendre la permission', 'S’éparpiller sur 5 idées à la fois'],
    energyLevel: 5,
    ritual: 'Choisir une seule action motrice dès le matin et laisser l’autre finir sa phrase.',
    prepTomorrow: 'Simplifier la liste de demain : 3 priorités nettes maximum, prêtes à démarrer.',
    astroNote: 'Le Soleil en Bélier trouve un terrain très porteur. Canalisez l’impulsion par la méthode de la Lune en Vierge.',
    luckyNumbers: ['1', '10', '19', '28'],
    tradingStatus: 'caution',
    tradingStatusLabel: 'Prudence',
    tradingRule: 'Tendance à anticiper : attendre impérativement la clôture de la bougie. Toléré seulement le mardi/jeudi sous calme parfait.',
    defaultPriorities: [
      'Engager la priorité numéro 1 avant 10 h',
      'Passer les appels décisifs en mode direct et courtois',
      'Rester sur un seul projet actif à la fois',
    ],
  },
  '11/2': {
    key: '11/2',
    label: 'Jour 11/2',
    shortTitle: 'Intuition & écoute',
    subtitle: 'Diplomatie, perception fine et calme',
    colors: [
      { name: 'Bleu', hex: '#2B5B84', usage: 'Stabilité mentale et clarté' },
      { name: 'Turquoise', hex: '#2A9D8F', usage: 'Fluidité dans les échanges' },
      { name: 'Argent', hex: '#B8C0CC', border: true, usage: 'Recul neutre et protection du calme' },
    ],
    idealFor: ['Écoute', 'Relations humaines', 'Suivis clients', 'Intuition', 'Discussions calmes'],
    vigilance: 'Hypersensibilité et doute : absorber facilement le stress des autres.',
    avoid: ['Décisions brusques', 'Confrontations', 'Surcharge de notifications'],
    energyLevel: 3,
    ritual: 'Couper les notifications inutiles par blocs de 60 minutes et écouter son ressenti corporel.',
    prepTomorrow: 'Prévoir une soirée légère et un vrai sommeil pour garder un esprit neutre demain.',
    astroNote: 'Écho direct au Chemin de vie 11/38 : belle lucidité relationnelle si vous protégez votre système nerveux.',
    luckyNumbers: ['11', '2', '29', '38'],
    tradingStatus: 'caution',
    tradingStatusLabel: 'Prudence',
    tradingRule: 'Uniquement si repos complet et esprit neutre validés. Toléré seulement mardi/jeudi sous calme parfait.',
    defaultPriorities: [
      'Faire les suivis humains et clients importants',
      'Accorder une vraie écoute sans précipiter la réponse',
      'Préserver une pause silencieuse à la mi-journée',
    ],
  },
  '3': {
    key: '3',
    label: 'Jour 3',
    shortTitle: 'Expression & création',
    subtitle: 'Communiquer, créer et relier avec légèreté',
    colors: [
      { name: 'Jaune', hex: '#E0B24C', usage: 'Clarté et chaleur d’expression' },
      { name: 'Bleu', hex: '#3B6EA5', usage: 'Justesse du propos' },
      { name: 'Violet', hex: '#6F5899', usage: 'Imagination et angle original' },
    ],
    idealFor: ['Tourner des vidéos Du Cœur', 'Créer du contenu', 'Réseauter', 'Échanges légers'],
    vigilance: 'Dispersion : envie de tout faire pour le fun sans finir l’essentiel.',
    avoid: ['Paperasse lourde', 'Tâches administratives', 'Trading'],
    energyLevel: 4,
    ritual: 'Capturer les idées dans une note unique et boucler un livrable créatif concret.',
    prepTomorrow: 'Ne pas ouvrir de nouveaux dossiers le soir : noter ses idées pour les trier demain.',
    astroNote: 'Fait écho à votre jour de naissance (12/3) et à l’Ascendant Sagittaire : belle fluidité pour vulgariser et transmettre.',
    luckyNumbers: ['3', '12', '21', '30'],
    tradingStatus: 'off',
    tradingStatusLabel: 'OFF strict',
    tradingRule: 'Interdiction stricte de trader : risque critique de dispersion et prises d’initiatives hors plan.',
    defaultPriorities: [
      'Tourner une vidéo Du Cœur ou produire un contenu authentique',
      'Entretenir un échange léger ou de réseau',
      'Garder les graphiques de trading fermés aujourd’hui',
    ],
  },
  '4/22': {
    key: '4/22',
    label: 'Jour 4/22',
    shortTitle: 'Structure & maîtrise',
    subtitle: 'Bâtir, planifier et consolider le concret',
    colors: [
      { name: 'Vert', hex: '#3E6B52', usage: 'Ancrage calme et constance' },
      { name: 'Beige', hex: '#D6C7B2', border: true, usage: 'Sobriété et ordre visuel' },
      { name: 'Or', hex: '#C29B38', usage: 'Qualité d’exécution durable' },
    ],
    idealFor: ['Structurer', 'Planifier', 'Bâtir des listes', 'Finances carrées', 'Discipline'],
    vigilance: 'Rigidité et perfectionnisme : frustration si un imprévu casse le plan.',
    avoid: ['Improviser sans plan', 'Bâcler une étape'],
    energyLevel: 4,
    ritual: 'Appliquer la leçon karmique du 4 : avancer bloc par bloc avec une marge pour l’imprévu.',
    prepTomorrow: 'Valider la liste structurée du lendemain et préparer son environnement de travail.',
    astroNote: 'Soutient directement la Lune en Vierge et l’année de naissance 22/4. Journée pilier pour bâtir du solide.',
    luckyNumbers: ['4', '22', '13', '31'],
    tradingStatus: 'green',
    tradingStatusLabel: 'Feu vert',
    tradingRule: 'Jour de référence pour la rigueur technique et le respect strict des règles. Session prioritaire si mardi ou jeudi.',
    defaultPriorities: [
      'Mettre à jour les finances carrées ou la planification',
      'Avancer une étape de fond sans sauter de détail',
      'Accepter qu’un bon plan tolère un petit ajustement',
    ],
  },
  '5': {
    key: '5',
    label: 'Jour 5',
    shortTitle: 'Mouvement & adaptation',
    subtitle: 'Souplesse, nouveauté et rythme dynamique',
    colors: [
      { name: 'Bleu', hex: '#2F6690', usage: 'Garder le cap dans le mouvement' },
      { name: 'Anthracite', hex: '#373C44', usage: 'Sang-froid face aux stimulations' },
    ],
    idealFor: ['Mouvement', 'Nouveauté', 'Sorties dynamiques', 'Tester un angle différent'],
    vigilance: 'Pic d’impatience et d’impulsivité : nervosité, FOMO, changer de cap trop vite.',
    avoid: ['Routines rigides', 'Achats impulsifs', 'Trading'],
    energyLevel: 5,
    ritual: 'Prendre l’air physiquement et respecter la règle des 24 heures avant tout achat non prévu.',
    prepTomorrow: 'Évacuer la nervosité du corps (marche, sport) avant de clôturer la journée.',
    astroNote: 'Attention à l’amplification du feu Bélier + Rat de Bois : l’énergie adore la vitesse mais déteste la précipitation.',
    luckyNumbers: ['5', '14', '23'],
    tradingStatus: 'off',
    tradingStatusLabel: 'OFF strict',
    tradingRule: 'Piège majeur du profil (recherche de sensation, FOMO, overtrading impulsif Bélier). Graphiques fermés.',
    defaultPriorities: [
      'Sortir bouger ou changer de décor de travail',
      'Tester un nouvel angle sur un sujet existant',
      'Reporter toute décision financière ou trading',
    ],
  },
  '6': {
    key: '6',
    label: 'Jour 6',
    shortTitle: 'Harmonie & service',
    subtitle: 'Proches, esthétique et responsabilité',
    colors: [
      { name: 'Or', hex: '#C69C3A', usage: 'Chaleur humaine et finesse' },
      { name: 'Blanc', hex: '#F4F4F0', border: true, usage: 'Respiration et simplicité' },
      { name: 'Bleu', hex: '#416788', usage: 'Justes limites relationnelles' },
    ],
    idealFor: ['Famille', 'Maison', 'Suivis chaleureux clients/proches', 'Esthétique et branding'],
    vigilance: 'Trop en porter : vouloir régler les problèmes de tout le monde et s’oublier.',
    avoid: ['Prospection agressive', 'Discussions froides'],
    energyLevel: 3,
    ritual: 'Dire oui avec cœur aux vrais engagements et dire non calmement au surplus.',
    prepTomorrow: 'Mettre de l’ordre dans son espace domestique ou de bureau pour partir léger demain.',
    astroNote: 'Résonne avec votre Personnalité 6 et votre Expression d’usage 6 : privilégier la qualité du lien et la loyauté.',
    luckyNumbers: ['6', '15', '24'],
    tradingStatus: 'caution',
    tradingStatusLabel: 'Prudence',
    tradingRule: 'Rythme posé, peu compatible avec la réactivité nerveuse requise. Toléré seulement mardi/jeudi sous calme parfait.',
    defaultPriorities: [
      'Prendre soin d’un proche ou d’un suivi chaleureux',
      'Soigner le visuel, le branding ou le cadre de travail',
      'Vérifier sa propre limite avant d’accepter une demande',
    ],
  },
  '7': {
    key: '7',
    label: 'Jour 7',
    shortTitle: 'Recul & discernement',
    subtitle: 'Analyse calme, recherche et temps solo',
    colors: [
      { name: 'Blanc', hex: '#F5F5F2', border: true, usage: 'Silence visuel et clarté' },
      { name: 'Argent', hex: '#B4BCC8', border: true, usage: 'Neutralité analytique' },
      { name: 'Bleu', hex: '#34597E', usage: 'Profondeur intellectuelle' },
    ],
    idealFor: ['Recul', 'Bilan', 'Analyse de chiffres/stats', 'Recherche tranquille', 'Temps solo'],
    vigilance: 'Baisse d’énergie sociale, risque de suranalyse.',
    avoid: ['Prospection à froid intense', 'Agenda surchargé'],
    energyLevel: 2,
    ritual: 'Travailler en bloc calme et stopper l’analyse dès que l’information suffit à décider.',
    prepTomorrow: 'Décharger ses réflexions sur papier avant de dormir pour libérer le mental.',
    astroNote: 'Proche de votre Expression officielle 16/7 et de la Lune en Vierge : acuité remarquable pour trier les faits.',
    luckyNumbers: ['7', '16', '25'],
    tradingStatus: 'green',
    tradingStatusLabel: 'Feu vert',
    tradingRule: 'Posture analytique calme, sélection d’entrées chirurgicales (sniper entry). Prioritaire si mardi ou jeudi.',
    defaultPriorities: [
      'Bloquer un temps solo d’analyse ou de bilan',
      'Étudier des chiffres, statistiques ou recherches sans bruit',
      'Alléger l’agenda social en fin de journée',
    ],
  },
  '8': {
    key: '8',
    label: 'Jour 8',
    shortTitle: 'Impact & décision',
    subtitle: 'Arbitrage d’affaires, finances et exécution',
    colors: [
      { name: 'Noir', hex: '#1C1E22', usage: 'Autorité sobre et concentration' },
      { name: 'Or', hex: '#C59A33', usage: 'Juste valeur et vision stratégique' },
      { name: 'Rouge', hex: '#9E3232', usage: 'Décision nette et assumée' },
    ],
    idealFor: ['Décisions d’affaires', 'Argent', 'Négociations', 'Actions concrètes à fort impact'],
    vigilance: 'Excès de contrôle : tension ou agacement si ça n’avance pas assez vite.',
    avoid: ['Forcer un résultat', 'Prendre un risque démesuré par orgueil'],
    energyLevel: 5,
    ritual: 'Prioriser l’effet de levier réel plutôt que la lutte de contrôle.',
    prepTomorrow: 'Noter un fait concret accompli aujourd’hui pour relâcher la pression exécutive.',
    astroNote: 'Double résonance avec l’Année personnelle 2026 (8) : discipline exécutive et mesure stricte du risque.',
    luckyNumbers: ['8', '17', '26'],
    tradingStatus: 'green',
    tradingStatusLabel: 'Feu vert',
    tradingRule: 'Lucidité stratégique. Condition stricte : interdiction formelle d’augmenter la taille du lot.',
    defaultPriorities: [
      'Traiter une décision d’affaires ou financière prioritaire',
      'Négocier avec faits, calme et limites précises',
      'Maintenir un risque strict sans rien forcer',
    ],
  },
  '9': {
    key: '9',
    label: 'Jour 9',
    shortTitle: 'Clôture & élagage',
    subtitle: 'Trier, conclure, relâcher et se reposer',
    colors: [
      { name: 'Blanc', hex: '#F4F4F1', border: true, usage: 'Espace neuf et allègement' },
      { name: 'Argent', hex: '#B8C0CC', border: true, usage: 'Détachement serein' },
      { name: 'Mauve', hex: '#886F9E', usage: 'Synthèse et lâcher-prise' },
    ],
    idealFor: ['Clôturer', 'Trier', 'Nettoyer', 'Lâcher prise', 'Repos', 'Bilan de fin de cycle'],
    vigilance: 'Fatigue mentale et irritabilité : patience plus courte face aux petits irritants.',
    avoid: ['Lancer un gros nouveau projet à froid'],
    energyLevel: 2,
    ritual: 'Archiver ou fermer un dossier ouvert depuis longtemps et privilégier un rythme doux.',
    prepTomorrow: 'Préparer la page blanche de demain (Jour 1) : rien à forcer ce soir.',
    astroNote: 'Invite à relâcher la pression nerveuse du 11 et l’autocritique Vierge avant le redémarrage de demain.',
    luckyNumbers: ['9', '18', '27'],
    tradingStatus: 'off',
    tradingStatusLabel: 'OFF strict',
    tradingRule: 'Énergie résiduelle, fatigue décisionnelle, tentation de forcer le marché. Accès aux graphiques fermé.',
    defaultPriorities: [
      'Clôturer ou trier un dossier en suspens',
      'Élaguer une tâche devenue obsolète',
      'Préserver une vraie plage de repos mental',
    ],
  },
};

export const TRADING_GUARDRAILS = [
  {
    title: 'Sous-jacents exclusifs',
    value: 'Or (XAUUSD) · Nasdaq (NAS100) · GBP/USD',
    detail: '1 seul actif à la fois pour éviter la surcharge d’attention.',
  },
  {
    title: 'Volume par session',
    value: '1 à 2 exécutions max',
    detail: 'Entrée matin, clôture avant 12 h 00 (ou 14 h 00 – 15 h 00 EST max), strict zéro overnight.',
  },
  {
    title: 'Dimensionnement',
    value: '0,5 % à 1 % max',
    detail: 'Risque fixe strict par trade. Ne jamais augmenter la taille de position en Jour 8.',
  },
  {
    title: 'Protection & arrêt',
    value: 'Stop-loss immédiat',
    detail: 'Dès 1 gain propre ou 2 pertes consécutives, fermeture immédiate de la plateforme.',
  },
];

export const TRADING_WINDOWS = [
  {
    id: 'elite',
    range: '08 h 00 – 11 h 00 EST',
    title: 'Fenêtre d’élite',
    detail: 'Chevauchement Londres / New York (GBP/USD et Or) + ouverture US à 09 h 30 (Nasdaq et Or).',
    tone: 'green' as const,
  },
  {
    id: 'dead',
    range: '11 h 30 – 13 h 30 EST',
    title: 'Zone morte',
    detail: 'Période de midi à faible volume : aucune nouvelle position.',
    tone: 'caution' as const,
  },
  {
    id: 'cutoff',
    range: '15 h 00 EST',
    title: 'Arrêt total',
    detail: 'Clôture de la journée. Si aucune configuration propre avant 11 h 00, couper les écrans.',
    tone: 'off' as const,
  },
];

export const SOURCE_DOSSIERS = [
  {
    id: 'd1',
    code: '01',
    title: 'Numérologie complète',
    subtitle: 'Pythagoricienne, Chaldéenne, 3-6-9 & Cycles',
    sections: ['Identité numérologique', 'Grille d’inclusion (20 lettres)', 'Cycles 2019–2028', 'Synchronicités'],
  },
  {
    id: 'd2',
    code: '02',
    title: 'Astrologie complète',
    subtitle: 'Occidentale, Ésotérique (Alice Bailey) & Chinoise',
    sections: ['Soleil Bélier · Lune Vierge · Asc. Sagittaire', 'Sept Rayons & Trois Croix', 'Rat de Bois (1984)'],
  },
  {
    id: 'd3',
    code: '03',
    title: 'Chiromancie',
    subtitle: 'Analyse des mains & Synthèse croisée',
    sections: ['Latéralité bilatérale', 'M majeur · Demi-lune · Croix X · Rascettes', 'Synthèse croisée 3 systèmes'],
  },
  {
    id: 'd4',
    code: '04',
    title: 'Grilles pratiques',
    subtitle: 'Météo du jour style Cue & Filtre Trading',
    sections: ['Grille complète des 9 jours', 'Couleurs & vigilances', 'Filtre intraday 3 étapes'],
  },
];
