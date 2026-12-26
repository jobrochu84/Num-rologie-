import React, { useEffect, useMemo, useState } from 'react';
import { Building2, Heart, Plus, Users } from 'lucide-react';
import {
  CompatibilityMode,
  ComputedProfile,
  computeAlignment,
  computeCompatibility,
} from '../utils/profileEngine';

interface CompatibilityPanelProps {
  profiles: ComputedProfile[];
  activeProfile: ComputedProfile;
  onOpenAddProfile: () => void;
}

const ALIGNMENT_PRESETS: Array<{
  label: string;
  kind: 'projet' | 'marque' | 'lieu';
  date: string;
}> = [
  { label: 'Du Cœur', kind: 'marque', date: '' },
  { label: 'HumanCore', kind: 'projet', date: '' },
  { label: 'Agence Kora', kind: 'marque', date: '' },
  { label: 'Montréal', kind: 'lieu', date: '' },
];

export const CompatibilityPanel: React.FC<CompatibilityPanelProps> = ({
  profiles,
  activeProfile,
  onOpenAddProfile,
}) => {
  const [panelMode, setPanelMode] = useState<'compat' | 'alignment'>('compat');

  // Compatibility state
  const [profileAId, setProfileAId] = useState<string>(activeProfile.raw.id);
  const [profileBId, setProfileBId] = useState<string>(
    profiles.find((p) => p.raw.id !== activeProfile.raw.id)?.raw.id ?? ''
  );
  const [relationMode, setRelationMode] = useState<CompatibilityMode>('amour');

  useEffect(() => {
    setProfileAId(activeProfile.raw.id);
    if (
      !profileBId ||
      profileBId === activeProfile.raw.id ||
      !profiles.some((p) => p.raw.id === profileBId)
    ) {
      const other = profiles.find((p) => p.raw.id !== activeProfile.raw.id);
      setProfileBId(other?.raw.id ?? '');
    }
  }, [activeProfile.raw.id, profiles, profileBId]);

  const profileA =
    profiles.find((p) => p.raw.id === profileAId) ?? activeProfile;
  const profileB = profiles.find((p) => p.raw.id === profileBId) ?? null;

  const compatReport = useMemo(() => {
    if (!profileB) return null;
    return computeCompatibility(profileA, profileB, relationMode);
  }, [profileA, profileB, relationMode]);

  // Alignment state
  const [entityKind, setEntityKind] = useState<'projet' | 'marque' | 'lieu'>('projet');
  const [entityName, setEntityName] = useState<string>('HumanCore');
  const [creationDate, setCreationDate] = useState<string>('');

  const alignmentReport = useMemo(() => {
    if (!entityName.trim()) return null;
    return computeAlignment(activeProfile, entityName, creationDate, entityKind);
  }, [activeProfile, entityName, creationDate, entityKind]);

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-white/[0.05] w-fit">
          <button
            type="button"
            onClick={() => setPanelMode('compat')}
            className={`min-h-[38px] px-4 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors ${
              panelMode === 'compat'
                ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            <span>Compatibilité (2 profils)</span>
          </button>
          <button
            type="button"
            onClick={() => setPanelMode('alignment')}
            className={`min-h-[38px] px-4 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors ${
              panelMode === 'alignment'
                ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Alignement (Projets / Marques / Lieux)</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenAddProfile}
          className="min-h-[38px] px-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.10] bg-white dark:bg-[#171A21] text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:border-[#C9A24D] inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="h-3.5 w-3.5 text-[#8F6D22] dark:text-[#C9A24D]" />
          <span>Ajouter un proche</span>
        </button>
      </div>

      {/* COMPATIBILITE */}
      {panelMode === 'compat' && (
        <div className="space-y-6">
          {profiles.length < 2 ? (
            <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-8 text-center space-y-4">
              <div className="mx-auto h-11 w-11 rounded-2xl bg-[#F2EFE8] dark:bg-[#1F232C] flex items-center justify-center text-[#8F6D22] dark:text-[#C9A24D]">
                <Users className="h-5 w-5" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                  Ajoutez un premier proche pour comparer
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Enregistrez un partenaire, un ami, un associé ou un membre de votre famille (nom complet et date de naissance) sur votre appareil pour lancer une lecture croisée complète en numérologie, astrologie chinoise et occidentale.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAddProfile}
                className="min-h-[42px] px-5 rounded-xl bg-[#C9A24D] text-[#0F1115] text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                <Plus className="h-4 w-4" />
                <span>Ajouter un profil maintenant</span>
              </button>
            </section>
          ) : (
            <>
              <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <label className="space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>Profil 1</span>
                    <select
                      value={profileA.raw.id}
                      onChange={(e) => setProfileAId(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl bg-zinc-50 dark:bg-[#1F232C] border border-zinc-200 dark:border-white/[0.10] px-3 text-sm text-zinc-900 dark:text-white"
                    >
                      {profiles.map((p) => (
                        <option key={p.raw.id} value={p.raw.id}>
                          {p.raw.usageName} ({p.lifePathDisplay} · {p.westernSign.name})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>Profil 2</span>
                    <select
                      value={profileB?.raw.id ?? ''}
                      onChange={(e) => setProfileBId(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl bg-zinc-50 dark:bg-[#1F232C] border border-zinc-200 dark:border-white/[0.10] px-3 text-sm text-zinc-900 dark:text-white"
                    >
                      {profiles
                        .filter((p) => p.raw.id !== profileA.raw.id)
                        .map((p) => (
                          <option key={p.raw.id} value={p.raw.id}>
                            {p.raw.usageName} ({p.lifePathDisplay} · {p.westernSign.name})
                          </option>
                        ))}
                    </select>
                  </label>

                  <div className="space-y-1.5">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 block">
                      Type de lien
                    </span>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-white/[0.05]">
                      {[
                        { id: 'amour', label: 'Amour' },
                        { id: 'amitie', label: 'Amitié' },
                        { id: 'famille', label: 'Famille' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setRelationMode(m.id as CompatibilityMode)}
                          className={`min-h-[34px] text-xs font-medium rounded-lg transition-colors ${
                            relationMode === m.id
                              ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {compatReport && profileB && (
                  <div className="pt-5 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-5">
                    {/* Nuanced Harmony Gauge */}
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400">
                            {profileA.raw.usageName} & {profileB.raw.usageName} · Lecture {relationMode}
                          </div>
                          <h3 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                            {compatReport.harmonyLabel}
                          </h3>
                        </div>
                        <span className="font-display text-4xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                          {compatReport.harmonyScore} %
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-zinc-100 dark:bg-white/[0.07] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#C9A24D] transition-all duration-300"
                          style={{ width: `${compatReport.harmonyScore}%` }}
                        />
                      </div>
                    </div>

                    {/* 3 Crossed Axes */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
                      <div className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-1">
                        <div className="text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                          Numérologie
                        </div>
                        <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          {compatReport.numerologyNote}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-1">
                        <div className="text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                          Astrologie chinoise
                        </div>
                        <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          {compatReport.chineseNote}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-1">
                        <div className="text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                          Éléments occidentaux
                        </div>
                        <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          {compatReport.westernNote}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* 3 Practical Blocks */}
              {compatReport && (
                <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-3">
                    <h4 className="font-display text-lg font-medium text-emerald-700 dark:text-[#10B981]">
                      Ce qui clique
                    </h4>
                    <ul className="space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {compatReport.clicks.map((c) => (
                        <li key={c} className="pb-2 border-b border-zinc-100 dark:border-white/[0.06] last:border-0 last:pb-0">
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-5 space-y-3">
                    <h4 className="font-display text-lg font-medium text-amber-700 dark:text-[#F59E0B]">
                      Points de friction
                    </h4>
                    <ul className="space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {compatReport.frictions.map((f) => (
                        <li key={f} className="pb-2 border-b border-zinc-100 dark:border-white/[0.06] last:border-0 last:pb-0">
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-[#F2EFE8] dark:bg-[#1F232C] border border-zinc-200/70 dark:border-white/[0.07] p-5 space-y-3">
                    <h4 className="font-display text-lg font-medium text-[#8F6D22] dark:text-[#C9A24D]">
                      Clé d’équilibre
                    </h4>
                    <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                      {compatReport.balanceKey}
                    </p>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {/* VERIFICATEUR D'ALIGNEMENT */}
      {panelMode === 'alignment' && (
        <section className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
              Vérificateur d’alignement · {activeProfile.raw.usageName}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Évaluez la résonance d’un projet, d’une marque ou d’un lieu avec votre profil actif (Pythagoricien, Chaldéen et date de lancement optionnelle).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3 space-y-1.5">
              <span className="text-xs text-zinc-500 dark:text-zinc-400 block">Catégorie</span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-white/[0.05]">
                {[
                  { id: 'projet', label: 'Projet' },
                  { id: 'marque', label: 'Marque' },
                  { id: 'lieu', label: 'Lieu' },
                ].map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setEntityKind(k.id as 'projet' | 'marque' | 'lieu')}
                    className={`min-h-[34px] text-xs font-medium rounded-lg transition-colors ${
                      entityKind === k.id
                        ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="md:col-span-5 space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <span>Nom du projet, de la marque ou du lieu</span>
              <input
                type="text"
                value={entityName}
                onChange={(e) => setEntityName(e.target.value)}
                placeholder="Ex. HumanCore, Agence Kora, Montréal..."
                className="w-full min-h-[42px] rounded-xl bg-zinc-50 dark:bg-[#1F232C] border border-zinc-200 dark:border-white/[0.10] px-4 text-sm text-zinc-900 dark:text-white"
              />
            </label>

            <label className="md:col-span-4 space-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <span>Date de création / lancement (optionnelle)</span>
              <input
                type="date"
                value={creationDate}
                onChange={(e) => setCreationDate(e.target.value)}
                className="w-full min-h-[42px] rounded-xl bg-zinc-50 dark:bg-[#1F232C] border border-zinc-200 dark:border-white/[0.10] px-4 text-sm font-mono tabular-nums text-zinc-900 dark:text-white"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="text-zinc-500 dark:text-zinc-400">Exemples rapides :</span>
            {ALIGNMENT_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setEntityName(p.label);
                  setEntityKind(p.kind);
                  setCreationDate(p.date);
                }}
                className="font-medium text-[#8F6D22] dark:text-[#C9A24D] hover:underline"
              >
                {p.label}
              </button>
            ))}
          </div>

          {alignmentReport && (
            <div className="pt-6 border-t border-zinc-200/80 dark:border-white/[0.08] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4">
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {alignmentReport.entityKind.toUpperCase()} · {alignmentReport.entityName}
                  </div>
                  <h3 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                    {alignmentReport.verdict}
                  </h3>
                </div>
                <span className="font-display text-4xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                  {alignmentReport.score} %
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-zinc-200/80 dark:border-white/[0.08]">
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Pythagoricien</div>
                  <div className="font-display text-2xl font-medium text-zinc-900 dark:text-white tabular-nums mt-0.5">
                    {alignmentReport.pythagorean}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Chaldéen</div>
                  <div className="font-display text-2xl font-medium text-[#8F6D22] dark:text-[#C9A24D] tabular-nums mt-0.5">
                    {alignmentReport.chaldean}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Chemin de création</div>
                  <div className="font-display text-2xl font-medium text-zinc-900 dark:text-white tabular-nums mt-0.5">
                    {alignmentReport.creationLifePath ?? '—'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Année chinoise</div>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-white mt-2">
                    {alignmentReport.creationAnimal ?? 'Date non précisée'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-emerald-700 dark:text-[#10B981]">
                    Points d’appui
                  </div>
                  <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {alignmentReport.strengths.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-amber-700 dark:text-[#F59E0B]">
                    Points de vigilance
                  </div>
                  <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {alignmentReport.watchouts.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
