import React, { useEffect, useMemo, useState } from 'react';
import { BookmarkPlus, Plus, Trash2, User, X } from 'lucide-react';
import {
  ASTROLOGY_COMBINED_DYNAMICS,
  ASTROLOGY_WESTERN,
  BIRTH_NUMBERS,
  CHALDEAN_BREAKDOWN,
  CHALDEAN_TABLE,
  CHINESE_ASTROLOGY,
  CROSS_SYNTHESIS,
  ENNEAGRAM_BRIDGE,
  GENERATED_ASSETS,
  IDENTITY_PROFILE,
  INCLUSION_GRID,
  NAME_PARTS_PYTHAGOREAN,
  OFFICIAL_VS_USAGE,
  PALMISTRY_HANDS,
  PALM_MARKS,
  PYTHAGOREAN_TABLE,
  PalmMark,
  SYNCHRONICITIES,
  THREE_CROSSES,
  TRIAD_369,
} from '../data/profileData';
import {
  JONATHAN_NATAL_CHART,
  LETTRALOGIE_PRESETS,
} from '../data/enrichedData';
import { calculateNameNumerology } from '../utils/numerology';
import {
  ComputedProfile,
  StoredProfile,
  computeDynamicInclusionGrid,
} from '../utils/profileEngine';
import { EditorialImage } from './EditorialImage';
import { AstroWheels } from './AstroWheels';
import { CompatibilityPanel } from './CompatibilityPanel';

export type ProfileSubTab =
  | 'numerology'
  | 'astrology'
  | 'palmistry'
  | 'synthesis'
  | 'compatibility';

interface SavedLettralogieItem {
  id: string;
  label: string;
  pythagorean: string;
  chaldean: string;
  pythagoreanTotal: number;
  chaldeanTotal: number;
}

const LETTRALOGIE_STORAGE_KEY = 'boussole_lettralogie_saved';

interface ProfileViewProps {
  activeSubTab: ProfileSubTab;
  onChangeSubTab: (tab: ProfileSubTab) => void;
  profiles: ComputedProfile[];
  activeProfile: ComputedProfile;
  onSelectProfile: (id: string) => void;
  onAddProfile: (profile: Omit<StoredProfile, 'id'>) => void;
  onDeleteProfile: (id: string) => void;
  todayDate: Date;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  activeSubTab,
  onChangeSubTab,
  profiles,
  activeProfile,
  onSelectProfile,
  onAddProfile,
  onDeleteProfile,
  todayDate,
}) => {
  const isJonathan = !!activeProfile.raw.isDefault;

  // Add-profile inline form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newUsageName, setNewUsageName] = useState('');
  const [newBirthDate, setNewBirthDate] = useState('');
  const [newRelation, setNewRelation] = useState('Proche');
  const [formError, setFormError] = useState<string | null>(null);

  // Lettralogie interactive calculator + saved local list
  const [customName, setCustomName] = useState(activeProfile.raw.fullName);
  const [savedWords, setSavedWords] = useState<SavedLettralogieItem[]>(() => {
    try {
      const raw = localStorage.getItem(LETTRALOGIE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedLettralogieItem[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return ['Du Cœur', 'HumanCore', 'Agence Kora'].map((word, idx) => {
      const res = calculateNameNumerology(word);
      return {
        id: `preset_${idx}`,
        label: word,
        pythagorean: res.pythagorean.reduced,
        chaldean: res.chaldean.reduced,
        pythagoreanTotal: res.pythagorean.total,
        chaldeanTotal: res.chaldean.total,
      };
    });
  });

  useEffect(() => {
    setCustomName(activeProfile.raw.fullName);
  }, [activeProfile.raw.id, activeProfile.raw.fullName]);

  useEffect(() => {
    try {
      localStorage.setItem(LETTRALOGIE_STORAGE_KEY, JSON.stringify(savedWords));
    } catch {
      // ignore storage errors
    }
  }, [savedWords]);

  const [selectedPalmMark, setSelectedPalmMark] = useState<PalmMark['id']>('m_majeur');

  const calc = useMemo(() => calculateNameNumerology(customName), [customName]);
  const activeMarkInfo = useMemo(
    () => PALM_MARKS.find((m) => m.id === selectedPalmMark) ?? PALM_MARKS[0],
    [selectedPalmMark]
  );

  const dynamicInclusion = useMemo(
    () =>
      isJonathan
        ? INCLUSION_GRID
        : computeDynamicInclusionGrid(activeProfile.raw.fullName),
    [isJonathan, activeProfile.raw.fullName]
  );

  const missingDigitsText = useMemo(() => {
    const missing = dynamicInclusion.filter((e) => e.isKarmicLesson).map((e) => e.digit);
    if (missing.length === 0) return 'Aucun chiffre manquant dans la grille';
    return `Manque(s) notable(s) : chiffre ${missing.join(', ')} (leçon karmique)`;
  }, [dynamicInclusion]);

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const full = newFullName.trim();
    const usage = newUsageName.trim() || full;
    if (!full || !/^\d{4}-\d{2}-\d{2}$/.test(newBirthDate)) {
      setFormError('Veuillez renseigner le nom complet et une date de naissance valide.');
      return;
    }
    setFormError(null);
    onAddProfile({
      fullName: full,
      usageName: usage,
      birthDate: newBirthDate,
      relation: newRelation.trim() || 'Proche',
    });
    setNewFullName('');
    setNewUsageName('');
    setNewBirthDate('');
    setShowAddForm(false);
  };

  const handleSaveLettralogie = () => {
    const trimmed = customName.trim();
    if (!trimmed || calc.cleaned.length === 0) return;
    if (savedWords.some((w) => w.label.toLowerCase() === trimmed.toLowerCase())) return;
    const item: SavedLettralogieItem = {
      id: `word_${Date.now()}`,
      label: trimmed,
      pythagorean: calc.pythagorean.reduced,
      chaldean: calc.chaldean.reduced,
      pythagoreanTotal: calc.pythagorean.total,
      chaldeanTotal: calc.chaldean.total,
    };
    setSavedWords((prev) => [item, ...prev]);
  };

  const handleRemoveSavedWord = (id: string) => {
    setSavedWords((prev) => prev.filter((w) => w.id !== id));
  };

  const birthDateFormatted = useMemo(() => {
    const months = [
      'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
      'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
    ];
    return `${activeProfile.birthDay} ${months[activeProfile.birthMonth - 1] ?? ''} ${activeProfile.birthYear}`;
  }, [activeProfile.birthDay, activeProfile.birthMonth, activeProfile.birthYear]);

  return (
    <div className="space-y-8">
      {/* Top Profile Selector Bar */}
      <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {profiles.map((p) => {
              const selected = p.raw.id === activeProfile.raw.id;
              return (
                <div key={p.raw.id} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => onSelectProfile(p.raw.id)}
                    className={`min-h-[38px] px-3.5 text-xs sm:text-sm font-medium rounded-xl border inline-flex items-center gap-2 transition-colors ${
                      selected
                        ? 'bg-[#C9A24D] text-[#0F1115] border-transparent font-semibold'
                        : 'bg-zinc-50 dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/[0.09] hover:border-[#C9A24D]/60'
                    }`}
                  >
                    <User className="h-3.5 w-3.5 shrink-0" />
                    <span>{p.raw.usageName}</span>
                    <span className={`font-mono text-[11px] tabular-nums ${selected ? 'text-[#0F1115]/80' : 'text-zinc-500 dark:text-zinc-400'}`}>
                      {p.lifePathDisplay}
                    </span>
                  </button>
                  {!p.raw.isDefault && (
                    <button
                      type="button"
                      aria-label={`Supprimer le profil ${p.raw.usageName}`}
                      onClick={() => onDeleteProfile(p.raw.id)}
                      className="ml-1 min-h-[34px] min-w-[30px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="min-h-[38px] px-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.10] bg-zinc-50 dark:bg-[#1F232C] text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D] hover:border-[#C9A24D] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {showAddForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            <span>{showAddForm ? 'Fermer' : 'Ajouter un profil'}</span>
          </button>
        </div>

        {/* Inline Add Profile Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateProfile}
            className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
          >
            <label className="lg:col-span-4 space-y-1 text-xs text-zinc-500 dark:text-zinc-400">
              <span>Nom complet (état civil)</span>
              <input
                type="text"
                required
                value={newFullName}
                onChange={(e) => setNewFullName(e.target.value)}
                placeholder="Ex. Marie-Claire Tremblay"
                className="w-full min-h-[40px] rounded-xl bg-zinc-50 dark:bg-[#0F1115] border border-zinc-200 dark:border-white/[0.10] px-3 text-sm text-zinc-900 dark:text-white"
              />
            </label>
            <label className="lg:col-span-3 space-y-1 text-xs text-zinc-500 dark:text-zinc-400">
              <span>Nom d’usage (optionnel)</span>
              <input
                type="text"
                value={newUsageName}
                onChange={(e) => setNewUsageName(e.target.value)}
                placeholder="Ex. Marie"
                className="w-full min-h-[40px] rounded-xl bg-zinc-50 dark:bg-[#0F1115] border border-zinc-200 dark:border-white/[0.10] px-3 text-sm text-zinc-900 dark:text-white"
              />
            </label>
            <label className="lg:col-span-2 space-y-1 text-xs text-zinc-500 dark:text-zinc-400">
              <span>Date de naissance</span>
              <input
                type="date"
                required
                value={newBirthDate}
                onChange={(e) => setNewBirthDate(e.target.value)}
                className="w-full min-h-[40px] rounded-xl bg-zinc-50 dark:bg-[#0F1115] border border-zinc-200 dark:border-white/[0.10] px-3 text-sm font-mono tabular-nums text-zinc-900 dark:text-white"
              />
            </label>
            <label className="lg:col-span-1 space-y-1 text-xs text-zinc-500 dark:text-zinc-400">
              <span>Lien</span>
              <input
                type="text"
                value={newRelation}
                onChange={(e) => setNewRelation(e.target.value)}
                placeholder="Proche"
                className="w-full min-h-[40px] rounded-xl bg-zinc-50 dark:bg-[#0F1115] border border-zinc-200 dark:border-white/[0.10] px-2.5 text-sm text-zinc-900 dark:text-white"
              />
            </label>
            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full min-h-[40px] px-4 rounded-xl bg-[#C9A24D] text-[#0F1115] text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Enregistrer
              </button>
            </div>
            {formError && (
              <p className="lg:col-span-12 text-xs text-red-600 dark:text-[#EF4444]">
                {formError}
              </p>
            )}
          </form>
        )}
      </section>

      {/* Header + Sub-tabs */}
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-zinc-900 dark:text-white">
            Profil · {activeProfile.raw.usageName}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 tabular-nums">
            {activeProfile.raw.fullName} · Né(e) le {birthDateFormatted}
            {isJonathan ? ` (${IDENTITY_PROFILE.birthTimeRange})` : ''} · Chemin {activeProfile.lifePathDisplay} ·{' '}
            {activeProfile.westernSign.name} · {activeProfile.chineseAnimal.name} de {activeProfile.chineseElement}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-white/[0.05] w-fit">
          {[
            { id: 'numerology', label: 'Numérologie' },
            { id: 'astrology', label: 'Astrologie' },
            { id: 'palmistry', label: 'Chiromancie' },
            { id: 'synthesis', label: 'Synthèse croisée' },
            { id: 'compatibility', label: 'Proches & Compatibilité' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeSubTab(tab.id as ProfileSubTab)}
              className={`min-h-[38px] px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                activeSubTab === tab.id
                  ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* NUMEROLOGIE */}
      {activeSubTab === 'numerology' && (
        <div className="space-y-8">
          {/* 01. Nombres de naissance */}
          <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                01. Nombres issus de la date de naissance
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                {String(activeProfile.birthDay).padStart(2, '0')} / {String(activeProfile.birthMonth).padStart(2, '0')} /{' '}
                {activeProfile.birthYear} · Constante personnelle : {activeProfile.birthConstant} · Jour personnel d’aujourd’hui :{' '}
                {activeProfile.todayNumerology.displayPersonalDay}
              </p>
            </div>

            {isJonathan ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {BIRTH_NUMBERS.map((item) => (
                  <div
                    key={item.title}
                    className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-2"
                  >
                    <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {item.title}
                    </div>
                    <div className="font-display text-4xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                      {item.value}
                    </div>
                    <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400 tabular-nums">
                      {item.formula}
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    title: 'Chemin de vie',
                    value: activeProfile.lifePathDisplay,
                    formula: `${activeProfile.birthDay} + ${activeProfile.birthMonth} + ${activeProfile.yearNumberDisplay} = ${activeProfile.lifePathRaw}`,
                    description: 'Axe central d’évolution, de rythme de vie et de réalisation durable.',
                  },
                  {
                    title: 'Jour de naissance',
                    value: activeProfile.dayNumberDisplay,
                    formula: `Jour ${activeProfile.birthDay}`,
                    description: 'Talent naturel spontané et manière d’agir au quotidien.',
                  },
                  {
                    title: 'Constante de naissance',
                    value: String(activeProfile.birthConstant),
                    formula: `${activeProfile.birthDay} + ${activeProfile.birthMonth} → ${activeProfile.birthConstant}`,
                    description: `Sert de base à l’Année personnelle (${activeProfile.todayNumerology.personalYear}) et au Jour personnel (${activeProfile.todayNumerology.displayPersonalDay}).`,
                  },
                  {
                    title: 'Nombre de maturité',
                    value: activeProfile.maturityDisplay,
                    formula: `Chemin ${activeProfile.lifePathDisplay} + Expression ${activeProfile.nameOfficial.pythagorean.reduced}`,
                    description: 'Synthèse qui s’affirme pleinement en seconde moitié de parcours.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-2"
                  >
                    <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {item.title}
                    </div>
                    <div className="font-display text-4xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                      {item.value}
                    </div>
                    <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400 tabular-nums">
                      {item.formula}
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 06. FEUILLE DE ROUTE PYTHAGORICIENNE COMPLETE (mise en valeur) */}
          <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-7">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                  Calcul dynamique · Âge actuel : {activeProfile.roadmap.age} ans
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-zinc-900 dark:text-white">
                  06. Feuille de route de vie (Pythagoricienne)
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
                  Les 3 grands Cycles de vie, les 4 Réalisations (Apogées) et les 4 Défis calculés dynamiquement depuis la date de naissance. La phase active aujourd’hui est soulignée en or brossé.
                </p>
              </div>

              <div className="rounded-xl bg-[#F2EFE8] dark:bg-[#1F232C] border border-[#C9A24D]/40 p-4 lg:max-w-sm space-y-1.5 shrink-0">
                <div className="text-[11px] font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                  Prochaine transition & repères clés
                </div>
                {activeProfile.roadmap.nextTransition ? (
                  <p className="text-xs sm:text-sm font-medium text-zinc-900 dark:text-white leading-snug">
                    {activeProfile.roadmap.nextTransition.summary}
                  </p>
                ) : (
                  <p className="text-xs text-zinc-700 dark:text-zinc-300">
                    Phase finale (4e Réalisation) en cours.
                  </p>
                )}
                <div className="text-xs text-zinc-600 dark:text-zinc-400 font-mono tabular-nums pt-1">
                  Défi majeur : {activeProfile.roadmap.majorChallenge}
                  {activeProfile.roadmap.karmicDebts.length > 0 && (
                    <>
                      {' · '}Dette karmique :{' '}
                      {activeProfile.roadmap.karmicDebts.map((d) => d.code).join(', ')}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* 3 Grands Cycles de vie */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Les 3 grands Cycles de vie (Mois · Jour · Année)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {activeProfile.roadmap.cycles.map((c) => (
                  <div
                    key={c.index}
                    className={`rounded-2xl p-5 border space-y-2 transition-colors ${
                      c.isCurrent
                        ? 'bg-[#F2EFE8] dark:bg-[#C9A24D]/[0.10] border-[#C9A24D]'
                        : 'bg-zinc-50/70 dark:bg-white/[0.02] border-zinc-200/80 dark:border-white/[0.08]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                        {c.name}
                      </span>
                      {c.isCurrent && (
                        <span className="text-[11px] font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                          Phase en cours
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={`font-display text-4xl font-medium tabular-nums ${
                          c.isCurrent
                            ? 'text-[#8F6D22] dark:text-[#C9A24D]'
                            : 'text-zinc-900 dark:text-white'
                        }`}
                      >
                        {c.value}
                      </span>
                      <div className="text-right font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                        <div>{c.ageRange}</div>
                        <div>{c.yearRange}</div>
                      </div>
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                      Source : {c.sourceLabel}
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pt-1">
                      {c.interpretation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Réalisations (Apogées) & 4 Défis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              {/* 4 Réalisations */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Les 4 Réalisations (Apogées)
                </h3>
                <div className="space-y-3">
                  {activeProfile.roadmap.pinnacles.map((p) => (
                    <div
                      key={p.index}
                      className={`rounded-xl p-4 border space-y-1.5 ${
                        p.isCurrent
                          ? 'bg-[#F2EFE8] dark:bg-[#C9A24D]/[0.10] border-[#C9A24D]'
                          : 'bg-zinc-50/70 dark:bg-white/[0.02] border-zinc-200/80 dark:border-white/[0.07]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2.5">
                          <span
                            className={`font-display text-2xl font-medium tabular-nums ${
                              p.isCurrent
                                ? 'text-[#8F6D22] dark:text-[#C9A24D]'
                                : 'text-zinc-900 dark:text-white'
                            }`}
                          >
                            {p.value}
                          </span>
                          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {p.label}
                          </span>
                          {p.isCurrent && (
                            <span className="text-[11px] font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                              · Actuelle
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                          {p.ageRange} ({p.yearRange})
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {p.interpretation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4 Défis */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Les 4 Défis (Challenges)
                </h3>
                <div className="space-y-3">
                  {activeProfile.roadmap.challenges.map((ch) => (
                    <div
                      key={ch.index}
                      className={`rounded-xl p-4 border space-y-1.5 ${
                        ch.isCurrent
                          ? 'bg-[#F2EFE8] dark:bg-[#C9A24D]/[0.10] border-[#C9A24D]'
                          : 'bg-zinc-50/70 dark:bg-white/[0.02] border-zinc-200/80 dark:border-white/[0.07]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2.5">
                          <span
                            className={`font-display text-2xl font-medium tabular-nums ${
                              ch.isCurrent
                                ? 'text-[#8F6D22] dark:text-[#C9A24D]'
                                : 'text-zinc-900 dark:text-white'
                            }`}
                          >
                            {ch.value}
                          </span>
                          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {ch.label}
                          </span>
                          {ch.isCurrent && (
                            <span className="text-[11px] font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                              · Actuel
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                          {ch.ageRange} ({ch.yearRange})
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {ch.interpretation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Dettes karmiques si présentes */}
            {activeProfile.roadmap.karmicDebts.length > 0 && (
              <div className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-2">
                <div className="text-xs font-semibold text-amber-700 dark:text-[#F59E0B]">
                  Dettes karmiques détectées
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeProfile.roadmap.karmicDebts.map((debt) => (
                    <div key={debt.code} className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      <span className="font-mono font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                        {debt.code}
                      </span>{' '}
                      <span className="text-zinc-500 dark:text-zinc-400">({debt.source})</span> — {debt.meaning}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 02. État civil vs Nom d'usage */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 space-y-5">
              <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                02. État civil vs nom d’usage
              </h2>
              {isJonathan ? (
                <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.08]">
                  {OFFICIAL_VS_USAGE.map((row) => (
                    <div key={row.aspect} className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">{row.aspect} · État civil</div>
                        <div className="font-display text-2xl font-medium text-zinc-900 dark:text-white tabular-nums">
                          {row.official}
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {row.officialMeaning}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">Nom d’usage (Jonathan Brochu)</div>
                        <div className="font-display text-2xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                          {row.usage}
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {row.usageMeaning}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.08]">
                  {[
                    {
                      aspect: 'Expression (total)',
                      off: `${activeProfile.nameOfficial.pythagorean.total} → ${activeProfile.nameOfficial.pythagorean.reduced}`,
                      usg: `${activeProfile.nameUsage.pythagorean.total} → ${activeProfile.nameUsage.pythagorean.reduced}`,
                    },
                    {
                      aspect: 'Élan de l’âme (voyelles)',
                      off: `${activeProfile.nameOfficial.pythagorean.vowels} → ${activeProfile.nameOfficial.pythagorean.vowelsReduced}`,
                      usg: `${activeProfile.nameUsage.pythagorean.vowels} → ${activeProfile.nameUsage.pythagorean.vowelsReduced}`,
                    },
                    {
                      aspect: 'Personnalité (consonnes)',
                      off: `${activeProfile.nameOfficial.pythagorean.consonants} → ${activeProfile.nameOfficial.pythagorean.consonantsReduced}`,
                      usg: `${activeProfile.nameUsage.pythagorean.consonants} → ${activeProfile.nameUsage.pythagorean.consonantsReduced}`,
                    },
                    {
                      aspect: 'Chaldéen',
                      off: `${activeProfile.nameOfficial.chaldean.total} → ${activeProfile.nameOfficial.chaldean.reduced}`,
                      usg: `${activeProfile.nameUsage.chaldean.total} → ${activeProfile.nameUsage.chaldean.reduced}`,
                    },
                  ].map((row) => (
                    <div key={row.aspect} className="py-3.5 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">{row.aspect} · État civil</div>
                        <div className="font-display text-2xl font-medium text-zinc-900 dark:text-white tabular-nums mt-0.5">
                          {row.off}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">Nom d’usage ({activeProfile.raw.usageName})</div>
                        <div className="font-display text-2xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums mt-0.5">
                          {row.usg}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 space-y-5">
              <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                Décomposition pythagoricienne
              </h2>
              {isJonathan ? (
                <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.08]">
                  {NAME_PARTS_PYTHAGOREAN.map((p) => (
                    <div key={p.part} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                          {p.part}
                        </span>
                        <span className="font-mono text-sm font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                          {p.total}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                        Total : {p.totalCalc}
                      </div>
                      <div className="text-xs text-zinc-600 dark:text-zinc-400">
                        Voyelles : {p.vowels} · Consonnes : {p.consonants}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.08]">
                  {activeProfile.raw.fullName
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean)
                    .map((part, idx) => {
                      const partCalc = calculateNameNumerology(part);
                      return (
                        <div key={`${part}-${idx}`} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                              {part}
                            </span>
                            <span className="font-mono text-sm font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                              {partCalc.pythagorean.total} → {partCalc.pythagorean.reduced}
                            </span>
                          </div>
                          <div className="text-xs text-zinc-600 dark:text-zinc-400 font-mono tabular-nums">
                            Voyelles : {partCalc.pythagorean.vowels} ({partCalc.pythagorean.vowelsReduced}) · Consonnes :{' '}
                            {partCalc.pythagorean.consonants} ({partCalc.pythagorean.consonantsReduced})
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}

              <div className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08]">
                <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">
                  Table pythagoricienne (1–9)
                </div>
                <div className="grid grid-cols-9 gap-1 text-center font-mono text-[11px]">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <div key={n} className="py-1.5 rounded-md bg-zinc-50 dark:bg-white/[0.04]">
                      <div className="font-semibold text-zinc-900 dark:text-white tabular-nums">{n}</div>
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-tight">
                        {PYTHAGOREAN_TABLE[n].join(' ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 03. Grille d'inclusion */}
          <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
              <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                03. Grille d’inclusion ({activeProfile.nameOfficial.cleaned.length} lettres)
              </h2>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {missingDigitsText}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-5">
              {dynamicInclusion.map((entry) => {
                const widthPct = Math.min(100, Math.round((entry.frequency / 5) * 100));
                return (
                  <div key={entry.digit} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-xl font-medium text-zinc-900 dark:text-white tabular-nums">
                          {entry.digit}
                        </span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          {entry.letters}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          entry.isKarmicLesson
                            ? 'text-amber-700 dark:text-[#F59E0B]'
                            : 'text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        {entry.frequency}×
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-zinc-100 dark:bg-white/[0.08] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          entry.isKarmicLesson ? 'bg-[#F59E0B]' : 'bg-[#C9A24D]'
                        }`}
                        style={{ width: `${Math.max(widthPct, entry.isKarmicLesson ? 4 : 0)}%` }}
                      />
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {entry.interpretation}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 04. Chaldéenne + Lettralogie avec Sauvegarder */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                  04. Numérologie chaldéenne (1–8)
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Le 9, jugé sacré, n’est attribué à aucune lettre et apparaît seulement comme résultante.
                </p>
              </div>
              {isJonathan ? (
                <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.08]">
                  {CHALDEAN_BREAKDOWN.map((row) => (
                    <div key={row.label} className="py-3 first:pt-0 last:pb-0 space-y-0.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {row.label}
                        </span>
                        <span className="font-mono text-xs text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                          {row.equation}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {row.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.08]">
                  <div className="py-3 first:pt-0 space-y-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        Nom complet ({activeProfile.raw.fullName})
                      </span>
                      <span className="font-mono text-xs text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                        {activeProfile.nameOfficial.chaldean.total} → {activeProfile.nameOfficial.chaldean.reduced}
                      </span>
                    </div>
                  </div>
                  <div className="py-3 last:pb-0 space-y-1">
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        Nom d’usage ({activeProfile.raw.usageName})
                      </span>
                      <span className="font-mono text-xs text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                        {activeProfile.nameUsage.chaldean.total} → {activeProfile.nameUsage.chaldean.reduced}
                      </span>
                    </div>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-8 gap-1 text-center font-mono text-[10px] pt-2 border-t border-zinc-200/80 dark:border-white/[0.08]">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div key={n} className="py-1.5 rounded-md bg-zinc-50 dark:bg-white/[0.04]">
                    <div className="font-semibold text-zinc-900 dark:text-white tabular-nums">{n}</div>
                    <div className="text-zinc-500 dark:text-zinc-400 mt-0.5 leading-tight">
                      {CHALDEAN_TABLE[n].join(' ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Calculateur Lettralogie + Sauvegarde locale */}
            <div className="lg:col-span-6 rounded-2xl bg-[#F2EFE8] dark:bg-[#1F232C] border border-zinc-200/70 dark:border-white/[0.07] p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                  Calculateur Lettralogie (nom, marque ou projet)
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Testez un mot ou une marque en pythagoricien & chaldéen et sauvegardez vos favoris localement.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Ex. Du Cœur, HumanCore, Agence Kora..."
                    className="flex-1 min-h-[44px] rounded-xl bg-white dark:bg-[#171A21] border border-zinc-300/70 dark:border-white/[0.12] px-4 text-sm text-zinc-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleSaveLettralogie}
                    disabled={calc.cleaned.length === 0}
                    className="min-h-[44px] px-4 rounded-xl bg-[#C9A24D] text-[#0F1115] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-40 transition-opacity shrink-0"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    <span>Sauvegarder</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  {LETTRALOGIE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCustomName(preset)}
                      className="text-xs font-medium text-[#8F6D22] dark:text-[#C9A24D] hover:underline"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {calc.cleaned.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-zinc-300/70 dark:border-white/[0.09]">
                  <div className="space-y-1">
                    <div className="text-xs text-zinc-600 dark:text-zinc-400">Pythagoricien</div>
                    <div className="font-display text-4xl font-medium text-zinc-900 dark:text-white tabular-nums">
                      {calc.pythagorean.reduced}
                    </div>
                    <div className="font-mono text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
                      Total {calc.pythagorean.total} · Âme {calc.pythagorean.vowelsReduced} ({calc.pythagorean.vowels}) · Pers. {calc.pythagorean.consonantsReduced} ({calc.pythagorean.consonants})
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-zinc-600 dark:text-zinc-400">Chaldéen</div>
                    <div className="font-display text-4xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                      {calc.chaldean.reduced}
                    </div>
                    <div className="font-mono text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
                      Total {calc.chaldean.total} ({calc.cleaned.length} lettres)
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Saisissez au moins une lettre pour calculer la vibration.
                </p>
              )}

              {/* Saved words list */}
              {savedWords.length > 0 && (
                <div className="pt-4 border-t border-zinc-300/70 dark:border-white/[0.09] space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Mots & marques sauvegardés ({savedWords.length})
                    </span>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Pyth. / Chald.
                    </span>
                  </div>
                  <div className="divide-y divide-zinc-300/50 dark:divide-white/[0.06] max-h-48 overflow-y-auto pr-1">
                    {savedWords.map((item) => (
                      <div
                        key={item.id}
                        className="py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => setCustomName(item.label)}
                          className="font-medium text-zinc-900 dark:text-zinc-100 hover:text-[#8F6D22] dark:hover:text-[#C9A24D] truncate text-left"
                        >
                          {item.label}
                        </button>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                            P:{item.pythagorean} ·{' '}
                            <span className="text-[#8F6D22] dark:text-[#C9A24D] font-semibold">
                              C:{item.chaldean}
                            </span>
                          </span>
                          <button
                            type="button"
                            aria-label={`Supprimer ${item.label}`}
                            onClick={() => handleRemoveSavedWord(item.id)}
                            className="text-zinc-400 hover:text-red-500 transition-colors p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 05. Triade 3-6-9 */}
          <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
              05. Triade 3-6-9, Ennéagramme & synchronicités
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TRIAD_369.map((pole) => (
                <div key={pole.pole} className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-1.5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-3xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                      {pole.pole}
                    </span>
                    <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {pole.title}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {pole.description}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed pt-4 border-t border-zinc-200/80 dark:border-white/[0.08]">
              <span className="font-semibold text-zinc-900 dark:text-white">Pont avec l’Ennéagramme : </span>
              {ENNEAGRAM_BRIDGE}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-zinc-200/80 dark:border-white/[0.08]">
              {SYNCHRONICITIES.map((sync) => (
                <div key={sync.code} className="space-y-1">
                  <div className="font-mono text-sm font-semibold text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                    {sync.code} · {sync.title}
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {sync.meaning}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ASTROLOGIE */}
      {activeSubTab === 'astrology' && (
        <div className="space-y-8">
          {/* Interactive Chinese & Western Wheels */}
          <AstroWheels activeProfile={activeProfile} todayDate={todayDate} />

          {/* Thème natal complet (10 planètes exactes pour Jonathan) */}
          {isJonathan ? (
            <>
              <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
                <div className="p-6 sm:p-8 border-b border-zinc-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                      12 avril 1984 · 00 h 04 · Montréal (45°30&apos; N, 73°34&apos; O)
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-medium text-zinc-900 dark:text-white">
                      Thème natal complet (10 planètes)
                    </h2>
                  </div>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    Ascendant Sagittaire · 6 planètes rétrogrades (R)
                  </span>
                </div>

                {/* Tabular Planets Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[740px]">
                    <thead>
                      <tr className="border-b border-zinc-200/80 dark:border-white/[0.08] text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        <th className="py-3 px-6">Planète</th>
                        <th className="py-3 px-4">Signe & degré</th>
                        <th className="py-3 px-4">Maison</th>
                        <th className="py-3 px-4">Domaine</th>
                        <th className="py-3 px-6">Lecture synthétique</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/80 dark:divide-white/[0.07] text-sm">
                      {JONATHAN_NATAL_CHART.map((row) => (
                        <tr key={row.planet} className="align-top hover:bg-zinc-50/70 dark:hover:bg-white/[0.02]">
                          <td className="py-3.5 px-6 whitespace-nowrap">
                            <span className="font-mono text-[#8F6D22] dark:text-[#C9A24D] mr-2">
                              {row.symbol}
                            </span>
                            <span className="font-semibold text-zinc-900 dark:text-white">
                              {row.planet}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap font-mono text-xs tabular-nums text-zinc-800 dark:text-zinc-200">
                            {row.sign} {row.degree}
                            {row.retrograde && (
                              <span className="ml-1.5 text-amber-700 dark:text-[#F59E0B] font-semibold">
                                R
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap font-mono text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
                            {row.house}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            {row.domain}
                          </td>
                          <td className="py-3.5 px-6 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-md">
                            {row.interpretation}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="rounded-3xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-5 relative min-h-[240px]">
                    <EditorialImage
                      src={GENERATED_ASSETS.armillaryPlate}
                      alt="Sphère armillaire en argent antique et verre dépoli sur travertin"
                      className="w-full h-full object-cover"
                      fallbackTitle="Bélier · Vierge · Sagittaire"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115]/90 via-[#0F1115]/30 to-transparent flex flex-col justify-end p-6 text-white">
                      <div className="text-xs text-white/80">Nuance horaire vérifiée</div>
                      <div className="font-display text-2xl font-medium mt-0.5 tabular-nums text-[#E5C97B]">
                        00 h 04 – 00 h 08
                      </div>
                      <p className="text-xs text-white/85 mt-1 leading-relaxed">
                        L’intervalle de quatre minutes maintient rigoureusement l’Ascendant en Sagittaire sans modifier la structure des maîtrises.
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-6">
                    <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                      Le triangle principal (Occidentale)
                    </h2>
                    <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.08]">
                      {ASTROLOGY_WESTERN.map((pt) => (
                        <div key={pt.point} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                          <div className="flex flex-wrap items-baseline gap-2.5">
                            <span className="font-display text-xl font-medium text-[#8F6D22] dark:text-[#C9A24D]">
                              {pt.point} en {pt.sign}
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400">
                              {pt.mode}
                            </span>
                          </div>
                          <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                            {pt.functionDesc}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            Vigilance : {pt.vigilance}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Dynamique combinée */}
              <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                  Dynamique combinée (Bélier + Vierge + Sagittaire)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {ASTROLOGY_COMBINED_DYNAMICS.map((dyn) => (
                    <div key={dyn.title} className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-1.5">
                      <div className="text-sm font-semibold text-zinc-900 dark:text-white">{dyn.title}</div>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {dyn.text}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Alice Bailey */}
              <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-6">
                <div className="space-y-1.5">
                  <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                    Astrologie ésotérique (Alice Bailey)
                  </h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
                    Le régent ésotérique de l’Ascendant Sagittaire est{' '}
                    <strong className="font-semibold text-zinc-900 dark:text-white">la Terre</strong> : l’âme a pour dessein d’ancrer les idéaux et intuitions supérieures dans des réalisations concrètes, structurées et immédiatement utiles au collectif.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {ASTROLOGY_WESTERN.map((pt) => (
                    <div key={pt.point} className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-2.5">
                      <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                        {pt.sign} ({pt.point})
                      </div>
                      <ul className="space-y-2">
                        {pt.rays.map((r) => (
                          <li key={r} className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-zinc-200/80 dark:border-white/[0.08]">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mb-4">
                    Les Trois Croix d’évolution
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {THREE_CROSSES.map((c) => (
                      <div key={c.cross} className="space-y-1">
                        <div className="text-sm font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                          {c.cross}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">{c.signs}</div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pt-1">
                          {c.stage}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Astrologie chinoise */}
              <section className="rounded-2xl bg-[#F2EFE8] dark:bg-[#1F232C] border border-zinc-200/70 dark:border-white/[0.07] p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                    Astrologie chinoise · {CHINESE_ASTROLOGY.sign} ({CHINESE_ASTROLOGY.year})
                  </h2>
                  <span className="text-xs font-medium text-[#8F6D22] dark:text-[#C9A24D]">
                    Polarité {CHINESE_ASTROLOGY.polarity}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <p>
                    <strong className="text-zinc-900 dark:text-white">Signe du Rat (Tzu) : </strong>
                    {CHINESE_ASTROLOGY.ratDesc}
                  </p>
                  <p>
                    <strong className="text-zinc-900 dark:text-white">Élément Bois : </strong>
                    {CHINESE_ASTROLOGY.woodDesc}
                  </p>
                  <p>
                    <strong className="text-zinc-900 dark:text-white">Forces majeures : </strong>
                    {CHINESE_ASTROLOGY.strengths}
                  </p>
                  <p>
                    <strong className="text-zinc-900 dark:text-white">Vigilances : </strong>
                    {CHINESE_ASTROLOGY.vigilance}
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-300/70 dark:border-white/[0.09] text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                  <strong>Clé d’alignement durable : </strong>
                  {CHINESE_ASTROLOGY.keyRule}
                </div>
              </section>
            </>
          ) : (
            <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                Synthèse astrologique · {activeProfile.raw.usageName}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                    Soleil en {activeProfile.westernSign.name} ({activeProfile.westernSign.element} · {activeProfile.westernSign.modality})
                  </div>
                  <p>{activeProfile.westernSign.traits}</p>
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                    {activeProfile.chineseAnimal.name} de {activeProfile.chineseElement} ({activeProfile.chinesePolarity})
                  </div>
                  <p>{activeProfile.chineseAnimal.traits}</p>
                </div>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 pt-3 border-t border-zinc-200/80 dark:border-white/[0.08]">
                Note : Le thème natal complet des 10 planètes et l’Ascendant requièrent l’heure et le lieu exacts de naissance (intégrés pour le profil principal de Jonathan).
              </p>
            </section>
          )}
        </div>
      )}

      {/* CHIROMANCIE INTERACTIVE */}
      {activeSubTab === 'palmistry' && (
        <div className="space-y-8">
          <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 flex flex-col items-center space-y-4">
                <svg
                  viewBox="0 0 380 280"
                  className="w-full max-w-[380px] h-auto"
                  role="img"
                  aria-label="Schéma interactif des deux paumes et marques palmaires"
                >
                  <g transform="translate(20, 14)">
                    <path
                      d="M52 195 C38 178 30 150 32 118 C32 95 20 82 28 70 C36 60 48 76 52 94 L54 44 C54 32 68 32 69 44 L72 86 L78 28 C79 16 93 17 94 29 L96 86 L104 34 C106 23 120 25 120 37 L118 92 L126 56 C129 46 142 50 140 61 L132 135 C130 165 118 188 108 198 L108 232 L54 232 Z"
                      className="fill-zinc-50 dark:fill-white/[0.04] stroke-zinc-300 dark:stroke-white/25"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M52 115 Q88 118 122 108"
                      fill="none"
                      className={selectedPalmMark === 'demi_lune' ? 'stroke-[#C9A24D]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
                      strokeWidth={selectedPalmMark === 'demi_lune' ? 3 : 1.5}
                      strokeLinecap="round"
                    />
                    <path
                      d="M54 134 Q86 140 118 148"
                      fill="none"
                      className={selectedPalmMark === 'm_majeur' ? 'stroke-[#C9A24D]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
                      strokeWidth={selectedPalmMark === 'm_majeur' ? 2.5 : 1.4}
                      strokeLinecap="round"
                    />
                    <path
                      d="M56 134 Q78 164 78 196"
                      fill="none"
                      className={selectedPalmMark === 'm_majeur' ? 'stroke-[#C9A24D]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
                      strokeWidth={selectedPalmMark === 'm_majeur' ? 2.5 : 1.4}
                      strokeLinecap="round"
                    />
                    <path
                      d="M84 196 L88 116"
                      fill="none"
                      className={selectedPalmMark === 'm_majeur' ? 'stroke-[#C9A24D]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
                      strokeWidth={selectedPalmMark === 'm_majeur' ? 2.5 : 1.2}
                      strokeLinecap="round"
                    />
                    <g onClick={() => setSelectedPalmMark('croix_x')} className="cursor-pointer">
                      <path
                        d="M90 122 L100 132 M100 122 L90 132"
                        className={selectedPalmMark === 'croix_x' ? 'stroke-[#C9A24D]' : 'stroke-zinc-500 dark:stroke-zinc-400'}
                        strokeWidth={selectedPalmMark === 'croix_x' ? 3 : 1.6}
                        strokeLinecap="round"
                      />
                    </g>
                    <path
                      d="M52 210 Q81 222 110 210"
                      fill="none"
                      onClick={() => setSelectedPalmMark('rascettes')}
                      className={`cursor-pointer ${selectedPalmMark === 'rascettes' ? 'stroke-[#C9A24D]' : 'stroke-zinc-400 dark:stroke-zinc-500'}`}
                      strokeWidth={selectedPalmMark === 'rascettes' ? 3 : 1.6}
                      strokeLinecap="round"
                    />
                    <text
                      x="81"
                      y="252"
                      textAnchor="middle"
                      className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-medium"
                    >
                      Main gauche (inné)
                    </text>
                  </g>

                  <g transform="translate(200, 14)">
                    <path
                      d="M108 195 C122 178 130 150 128 118 C128 95 140 82 132 70 C124 60 112 76 108 94 L106 44 C106 32 92 32 91 44 L88 86 L82 28 C81 16 67 17 66 29 L64 86 L56 34 C54 23 40 25 40 37 L42 92 L34 56 C31 46 18 50 20 61 L28 135 C30 165 42 188 52 198 L52 232 L106 232 Z"
                      className="fill-zinc-50 dark:fill-white/[0.04] stroke-zinc-300 dark:stroke-white/25"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M108 115 Q72 118 38 108"
                      fill="none"
                      className={selectedPalmMark === 'demi_lune' ? 'stroke-[#C9A24D]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
                      strokeWidth={selectedPalmMark === 'demi_lune' ? 3 : 1.5}
                      strokeLinecap="round"
                    />
                    <path
                      d="M106 134 Q74 140 42 148"
                      fill="none"
                      className={selectedPalmMark === 'm_majeur' ? 'stroke-[#C9A24D]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
                      strokeWidth={selectedPalmMark === 'm_majeur' ? 2.5 : 1.4}
                      strokeLinecap="round"
                    />
                    <path
                      d="M104 134 Q82 164 82 196"
                      fill="none"
                      className={selectedPalmMark === 'm_majeur' ? 'stroke-[#C9A24D]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
                      strokeWidth={selectedPalmMark === 'm_majeur' ? 2.5 : 1.4}
                      strokeLinecap="round"
                    />
                    <path
                      d="M76 196 L72 116"
                      fill="none"
                      className={selectedPalmMark === 'm_majeur' ? 'stroke-[#C9A24D]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
                      strokeWidth={selectedPalmMark === 'm_majeur' ? 2.5 : 1.2}
                      strokeLinecap="round"
                    />
                    <g onClick={() => setSelectedPalmMark('croix_x')} className="cursor-pointer">
                      <path
                        d="M60 122 L70 132 M70 122 L60 132"
                        className={selectedPalmMark === 'croix_x' ? 'stroke-[#C9A24D]' : 'stroke-zinc-500 dark:stroke-zinc-400'}
                        strokeWidth={selectedPalmMark === 'croix_x' ? 3 : 1.6}
                        strokeLinecap="round"
                      />
                    </g>
                    <g onClick={() => setSelectedPalmMark('rascettes')} className="cursor-pointer">
                      <line
                        x1="52"
                        x2="108"
                        y1="209"
                        y2="209"
                        className={selectedPalmMark === 'rascettes' ? 'stroke-[#C9A24D]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
                        strokeWidth={selectedPalmMark === 'rascettes' ? 2.8 : 1.6}
                      />
                      <line
                        x1="52"
                        x2="108"
                        y1="216"
                        y2="216"
                        className={selectedPalmMark === 'rascettes' ? 'stroke-[#C9A24D]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
                        strokeWidth={selectedPalmMark === 'rascettes' ? 2.4 : 1.3}
                      />
                    </g>
                    <text
                      x="79"
                      y="252"
                      textAnchor="middle"
                      className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-medium"
                    >
                      Main droite (acquis)
                    </text>
                  </g>
                </svg>

                <div className="flex flex-wrap justify-center gap-2">
                  {PALM_MARKS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedPalmMark(m.id)}
                      className={`min-h-[38px] px-3 text-xs font-medium rounded-lg border transition-colors ${
                        selectedPalmMark === m.id
                          ? 'bg-[#C9A24D] text-[#0F1115] border-transparent font-semibold'
                          : 'bg-zinc-50 dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/[0.09] hover:border-[#C9A24D]/60'
                      }`}
                    >
                      {m.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div className="space-y-1.5">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    Repère sélectionné · {activeMarkInfo.location}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-zinc-900 dark:text-white">
                    {activeMarkInfo.title}
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {activeMarkInfo.interpretation}
                </p>
                <div className="pt-4 border-t border-zinc-200/80 dark:border-white/[0.08] text-xs sm:text-sm text-[#8F6D22] dark:text-[#C9A24D]">
                  Écho croisé : {activeMarkInfo.connection}
                </div>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[PALMISTRY_HANDS.left, PALMISTRY_HANDS.right].map((hand) => (
              <div
                key={hand.title}
                className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 space-y-3"
              >
                <div className="text-xs text-[#8F6D22] dark:text-[#C9A24D] font-medium">
                  {hand.role}
                </div>
                <h3 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                  {hand.title}
                </h3>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {hand.summary}
                </p>
                <div className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  <p><strong className="text-zinc-900 dark:text-zinc-100">Dynamique :</strong> {hand.dynamic}</p>
                  <p><strong className="text-zinc-900 dark:text-zinc-100">Rascette :</strong> {hand.wristLine}</p>
                  <p><strong className="text-zinc-900 dark:text-zinc-100">Ressenti moteur :</strong> {hand.sensory}</p>
                </div>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* SYNTHESE CROISEE */}
      {activeSubTab === 'synthesis' && (
        <div className="space-y-6">
          <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] divide-y divide-zinc-200/80 dark:divide-white/[0.08] overflow-hidden">
            {CROSS_SYNTHESIS.map((row) => (
              <div key={row.theme} className="p-6 space-y-4">
                <h2 className="font-display text-xl font-medium text-[#8F6D22] dark:text-[#C9A24D]">
                  {row.theme}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Numérologie</div>
                    <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{row.numerology}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Astrologie</div>
                    <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{row.astrology}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Chiromancie</div>
                    <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{row.palmistry}</p>
                  </div>
                </div>
              </div>
            ))}
          </section>

          <section className="rounded-2xl bg-[#F2EFE8] dark:bg-[#1F232C] border border-zinc-200/70 dark:border-white/[0.07] p-6 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            <strong className="text-zinc-900 dark:text-white">Note de recul : </strong>
            {IDENTITY_PROFILE.methodologyNote}
          </section>
        </div>
      )}

      {/* PROCHES & COMPATIBILITE */}
      {activeSubTab === 'compatibility' && (
        <CompatibilityPanel
          profiles={profiles}
          activeProfile={activeProfile}
          onOpenAddProfile={() => setShowAddForm(true)}
        />
      )}
    </div>
  );
};
