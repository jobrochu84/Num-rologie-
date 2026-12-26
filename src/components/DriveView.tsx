import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Folder,
  LogOut,
  Presentation,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  DriveAuthError,
  DriveFileItem,
  FOLDER_MIME,
  SHEET_MIME,
  SLIDE_MIME,
  fetchDriveFilePreview,
  formatFileSize,
  formatModifiedDate,
  getFileCategoryLabel,
  listDriveFiles,
} from '../services/driveApi';
import { SOURCE_DOSSIERS } from '../data/profileData';
import { STUDY_SHEETS, StudySheet } from '../data/enrichedData';
import { GoogleSignInButton } from './GoogleSignInButton';

interface DriveViewProps {
  user: User | null;
  token: string | null;
  isCheckingAuth: boolean;
  needsAuth: boolean;
  isSigningIn: boolean;
  authNotice: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onAuthExpired: () => void;
  onOpenDossierTarget: (id: string) => void;
}

interface Breadcrumb {
  id: string | null;
  name: string;
}

type DriveCategory = 'all' | 'folders' | 'docs' | 'slides' | 'sheets' | 'pdf';
type StudyTab = 'lecture' | 'points' | 'notes';

function studyNoteKey(sheetId: string) {
  return `boussole_study_notes_${sheetId}`;
}

export const DriveView: React.FC<DriveViewProps> = ({
  user,
  token,
  isCheckingAuth,
  needsAuth,
  isSigningIn,
  authNotice,
  onSignIn,
  onSignOut,
  onAuthExpired,
  onOpenDossierTarget,
}) => {
  // Study sheets state (100% unlocked)
  const [selectedSheetId, setSelectedSheetId] = useState<string>(STUDY_SHEETS[0].id);
  const [studyTab, setStudyTab] = useState<StudyTab>('lecture');
  const [studyNotes, setStudyNotes] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const s of STUDY_SHEETS) {
      try {
        initial[s.id] = localStorage.getItem(studyNoteKey(s.id)) ?? '';
      } catch {
        initial[s.id] = '';
      }
    }
    return initial;
  });

  const activeSheet: StudySheet =
    STUDY_SHEETS.find((s) => s.id === selectedSheetId) ?? STUDY_SHEETS[0];

  const updateStudyNote = (sheetId: string, val: string) => {
    setStudyNotes((prev) => ({ ...prev, [sheetId]: val }));
    try {
      localStorage.setItem(studyNoteKey(sheetId), val);
    } catch {
      // ignore storage errors
    }
  };

  // Google Drive Explorer state
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [category, setCategory] = useState<DriveCategory>('all');
  const [breadcrumbs, setBreadcrumbs] = useState<Breadcrumb[]>([
    { id: null, name: 'Mon Drive' },
  ]);

  const [selectedFile, setSelectedFile] = useState<DriveFileItem | null>(null);
  const [previewText, setPreviewText] = useState('');
  const [previewKind, setPreviewKind] = useState<'idle' | 'loading' | 'text' | 'unsupported'>('idle');

  const currentFolder = breadcrumbs[breadcrumbs.length - 1];

  const loadFiles = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const items = await listDriveFiles(token, {
        folderId: activeSearch ? undefined : currentFolder.id,
        searchQuery: activeSearch || undefined,
        category,
      });
      setFiles(items);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        onAuthExpired();
        setError(err.message);
      } else {
        setError('Impossible de charger les fichiers Google Drive pour le moment.');
      }
    } finally {
      setLoading(false);
    }
  }, [token, currentFolder.id, activeSearch, category, onAuthExpired]);

  useEffect(() => {
    if (!needsAuth && token) {
      void loadFiles();
    }
  }, [needsAuth, token, loadFiles]);

  const openFolder = (folder: DriveFileItem) => {
    setActiveSearch('');
    setSearchInput('');
    setBreadcrumbs((prev) => [...prev, { id: folder.id, name: folder.name }]);
  };

  const navigateBreadcrumb = (index: number) => {
    setActiveSearch('');
    setSearchInput('');
    setBreadcrumbs((prev) => prev.slice(0, index + 1));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchInput.trim());
  };

  const handleOpenPreview = async (file: DriveFileItem) => {
    if (file.mimeType === FOLDER_MIME) {
      openFolder(file);
      return;
    }
    setSelectedFile(file);
    setPreviewText('');
    if (!token) {
      setPreviewKind('unsupported');
      return;
    }
    setPreviewKind('loading');
    try {
      const result = await fetchDriveFilePreview(token, file);
      if (result.kind === 'text') {
        setPreviewText(result.text);
        setPreviewKind('text');
      } else {
        setPreviewKind('unsupported');
      }
    } catch (err) {
      if (err instanceof DriveAuthError) {
        onAuthExpired();
      }
      setPreviewKind('unsupported');
    }
  };

  const renderFileIcon = (mimeType: string) => {
    if (mimeType === FOLDER_MIME) {
      return <Folder className="h-5 w-5 text-[#8F6D22] dark:text-[#C9A24D] shrink-0" strokeWidth={1.7} />;
    }
    if (mimeType === SHEET_MIME || mimeType.includes('spreadsheet')) {
      return <FileSpreadsheet className="h-5 w-5 text-emerald-700 dark:text-[#10B981] shrink-0" strokeWidth={1.7} />;
    }
    if (mimeType === SLIDE_MIME || mimeType.includes('presentation')) {
      return <Presentation className="h-5 w-5 text-amber-700 dark:text-[#F59E0B] shrink-0" strokeWidth={1.7} />;
    }
    return <FileText className="h-5 w-5 text-zinc-600 dark:text-zinc-300 shrink-0" strokeWidth={1.7} />;
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-zinc-900 dark:text-white">
            Bibliothèque & Google Drive
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Consultez vos fiches d’étude débloquées, vos 4 dossiers sources analysés et l’explorateur direct de votre Google Drive.
          </p>
        </div>

        {!needsAuth && user && (
          <div className="flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="truncate max-w-[200px]">{user.email}</span>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-zinc-200 dark:border-white/[0.09] bg-white dark:bg-[#171A21] text-zinc-700 dark:text-zinc-200 hover:border-[#C9A24D]/60 transition-colors whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Déconnexion</span>
            </button>
          </div>
        )}
      </section>

      {/* UNLOCKED STUDY SHEETS (FICHES D'ETUDE) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#8F6D22] dark:text-[#C9A24D]" />
            <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
              Fiches d’étude
            </h2>
          </div>
          <span className="text-xs text-[#8F6D22] dark:text-[#C9A24D] font-medium">
            4 guides complets · Accès libre sans cadenas
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Sheet selector list */}
          <div className="lg:col-span-4 space-y-2">
            {STUDY_SHEETS.map((sheet) => {
              const active = sheet.id === activeSheet.id;
              const hasNote = (studyNotes[sheet.id] ?? '').trim().length > 0;
              return (
                <button
                  key={sheet.id}
                  type="button"
                  onClick={() => setSelectedSheetId(sheet.id)}
                  className={`w-full text-left rounded-2xl p-4 border transition-colors space-y-1 ${
                    active
                      ? 'bg-[#F2EFE8] dark:bg-[#1F232C] border-[#C9A24D]'
                      : 'bg-white dark:bg-[#171A21] border-zinc-200/80 dark:border-white/[0.08] hover:border-[#C9A24D]/50'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#8F6D22] dark:text-[#C9A24D]">
                      {sheet.code} · {sheet.readTime}
                    </span>
                    {hasNote && (
                      <span className="text-[11px] text-emerald-700 dark:text-[#10B981]">
                        Note enregistrée
                      </span>
                    )}
                  </div>
                  <div className="font-display text-lg font-medium text-zinc-900 dark:text-white leading-snug">
                    {sheet.title}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 leading-snug">
                    {sheet.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active sheet reader with 3 sub-tabs: Lecture / Points clés / Mes notes */}
          <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-6 sm:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-4 border-b border-zinc-200/80 dark:border-white/[0.08]">
              <div className="space-y-1">
                <div className="text-xs font-mono text-[#8F6D22] dark:text-[#C9A24D]">
                  Fiche {activeSheet.code} · Lecture {activeSheet.readTime}
                </div>
                <h3 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                  {activeSheet.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                  {activeSheet.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-white/[0.05] w-fit shrink-0">
                {[
                  { id: 'lecture', label: 'Lecture' },
                  { id: 'points', label: 'Points clés' },
                  { id: 'notes', label: 'Mes notes' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setStudyTab(t.id as StudyTab)}
                    className={`min-h-[34px] px-3 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      studyTab === t.id
                        ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {studyTab === 'lecture' && (
              <div className="space-y-4">
                {activeSheet.lecture.map((para, i) => (
                  <p
                    key={i}
                    className="text-sm sm:text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300"
                  >
                    {para}
                  </p>
                ))}
              </div>
            )}

            {studyTab === 'points' && (
              <ul className="space-y-3">
                {activeSheet.keyPoints.map((pt, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed pb-3 border-b border-zinc-100 dark:border-white/[0.06] last:border-0 last:pb-0"
                  >
                    <span className="font-mono text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D] mt-0.5 tabular-nums">
                      0{i + 1}.
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            )}

            {studyTab === 'notes' && (
              <div className="space-y-3">
                <p className="text-xs text-[#8F6D22] dark:text-[#C9A24D] leading-relaxed">
                  Piste de réflexion : {activeSheet.reflectionPrompt}
                </p>
                <textarea
                  value={studyNotes[activeSheet.id] ?? ''}
                  onChange={(e) => updateStudyNote(activeSheet.id, e.target.value)}
                  rows={5}
                  placeholder="Écrivez vos observations personnelles pour cette fiche (enregistré automatiquement sur votre appareil)..."
                  className="w-full rounded-xl bg-zinc-50 dark:bg-[#0F1115] border border-zinc-200 dark:border-white/[0.10] px-4 py-3 text-sm text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 resize-y"
                />
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Sauvegarde locale automatique sur cet appareil.
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* GOOGLE DRIVE EXPLORER (PRESERVED INTACT) */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
            Explorateur Google Drive
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Dossiers, decks, feuilles et documents en direct
          </span>
        </div>

        {isCheckingAuth ? (
          <div className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            Vérification de la connexion Google Drive...
          </div>
        ) : needsAuth ? (
          <div className="rounded-3xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-8 sm:p-10 flex flex-col items-center text-center gap-5">
            <div className="h-12 w-12 rounded-2xl bg-[#F2EFE8] dark:bg-[#1F232C] flex items-center justify-center text-[#8F6D22] dark:text-[#C9A24D]">
              <Folder className="h-6 w-6" strokeWidth={1.6} />
            </div>
            {typeof window !== 'undefined' && typeof window.BoussoleNative !== 'undefined' ? (
              <>
                <div className="space-y-2 max-w-lg">
                  <h3 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                    Accès rapide à Google Drive
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Toutes vos fiches d’étude, vos notes personnelles et vos 4 dossiers sources sont déjà intégrés hors-ligne dans l’application. Pour consulter vos autres documents cloud, ouvrez directement Google Drive sur votre téléphone.
                  </p>
                </div>
                <a
                  href="https://drive.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-5 rounded-xl bg-[#C9A24D] text-[#0F1115] text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <span>Ouvrir Google Drive</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </>
            ) : (
              <>
                <div className="space-y-2 max-w-lg">
                  <h3 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
                    Connecter Google Drive
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Connectez votre compte Google pour explorer vos dossiers de projets, présentations, feuilles de calcul et documents directement dans cet espace.
                  </p>
                </div>
                {authNotice && (
                  <p className="text-xs text-red-700 dark:text-[#EF4444] max-w-md">
                    {authNotice}
                  </p>
                )}
                <GoogleSignInButton
                  onClick={onSignIn}
                  disabled={isSigningIn}
                  label={isSigningIn ? 'Connexion en cours...' : 'Sign in with Google'}
                />
              </>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-zinc-200/80 dark:border-white/[0.08] space-y-4">
              <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-lg">
                  <div className="relative flex-1">
                    <Search className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Rechercher un dossier, deck ou document..."
                      className="w-full min-h-[42px] pl-10 pr-9 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.09] text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        aria-label="Effacer la recherche"
                        onClick={() => {
                          setSearchInput('');
                          setActiveSearch('');
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="min-h-[42px] px-4 rounded-xl bg-[#C9A24D] text-[#0F1115] text-sm font-semibold whitespace-nowrap hover:opacity-90 transition-opacity"
                  >
                    Chercher
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => void loadFiles()}
                  disabled={loading}
                  className="min-h-[40px] px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border border-zinc-200 dark:border-white/[0.09] text-zinc-700 dark:text-zinc-300 hover:border-[#C9A24D]/60 whitespace-nowrap self-start md:self-auto"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Actualiser</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <nav aria-label="Chemin du dossier" className="flex flex-wrap items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {activeSearch ? (
                    <span>Résultats pour « {activeSearch} »</span>
                  ) : (
                    breadcrumbs.map((crumb, idx) => (
                      <React.Fragment key={`${crumb.id ?? 'root'}-${idx}`}>
                        {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
                        <button
                          type="button"
                          onClick={() => navigateBreadcrumb(idx)}
                          className={`hover:text-zinc-900 dark:hover:text-white ${
                            idx === breadcrumbs.length - 1
                              ? 'font-semibold text-[#8F6D22] dark:text-[#C9A24D]'
                              : ''
                          }`}
                        >
                          {crumb.name}
                        </button>
                      </React.Fragment>
                    ))
                  )}
                </nav>

                <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-white/[0.05] w-fit">
                  {[
                    { id: 'all', label: 'Tous' },
                    { id: 'folders', label: 'Dossiers' },
                    { id: 'docs', label: 'Docs' },
                    { id: 'slides', label: 'Slides' },
                    { id: 'sheets', label: 'Sheets' },
                    { id: 'pdf', label: 'PDF' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id as DriveCategory)}
                      className={`min-h-[32px] px-2.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        category === cat.id
                          ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="p-6 text-sm text-red-700 dark:text-[#EF4444] flex flex-wrap items-center justify-between gap-3">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="text-xs font-semibold underline"
                >
                  Se reconnecter
                </button>
              </div>
            )}

            {loading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-14 rounded-xl bg-zinc-100 dark:bg-white/[0.05] animate-pulse"
                  />
                ))}
              </div>
            ) : files.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <div className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Aucun fichier trouvé ici
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Essayez un autre filtre, une autre recherche ou remontez dans un dossier parent.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.08]">
                {files.map((file) => {
                  const isFolder = file.mimeType === FOLDER_MIME;
                  const modified = formatModifiedDate(file.modifiedTime);
                  const size = formatFileSize(file.size);
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => void handleOpenPreview(file)}
                      className="w-full text-left px-5 sm:px-6 py-4 flex items-center gap-4 hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      {renderFileIcon(file.mimeType)}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                          {file.name}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 flex flex-wrap items-center gap-1.5 mt-0.5 tabular-nums">
                          <span>{getFileCategoryLabel(file.mimeType)}</span>
                          {modified && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{modified}</span>
                            </>
                          )}
                          {size && !isFolder && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{size}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-zinc-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* File Preview Modal */}
      {selectedFile && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-6"
          onClick={() => setSelectedFile(null)}
        >
          <div
            className="w-full sm:max-w-2xl max-h-[85vh] bg-white dark:bg-[#171A21] rounded-t-3xl sm:rounded-3xl border border-zinc-200/80 dark:border-white/[0.10] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6 border-b border-zinc-200/80 dark:border-white/[0.08] flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  {getFileCategoryLabel(selectedFile.mimeType)}
                  {selectedFile.modifiedTime ? ` · ${formatModifiedDate(selectedFile.modifiedTime)}` : ''}
                </div>
                <h3 className="font-display text-xl font-medium text-zinc-900 dark:text-white truncate mt-0.5">
                  {selectedFile.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Fermer l’aperçu"
                onClick={() => setSelectedFile(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-zinc-100 dark:hover:bg-white/5 text-zinc-600 dark:text-zinc-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto flex-1">
              {previewKind === 'loading' && (
                <div className="space-y-2.5">
                  <div className="h-4 rounded bg-zinc-100 dark:bg-white/5 animate-pulse w-5/6" />
                  <div className="h-4 rounded bg-zinc-100 dark:bg-white/5 animate-pulse w-full" />
                  <div className="h-4 rounded bg-zinc-100 dark:bg-white/5 animate-pulse w-2/3" />
                </div>
              )}
              {previewKind === 'text' && (
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {previewText || '(Document vide)'}
                </pre>
              )}
              {previewKind === 'unsupported' && (
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  L’aperçu texte direct n’est pas disponible pour ce format. Utilisez le lien ci-dessous pour consulter le fichier dans Google Drive.
                </p>
              )}
            </div>

            {selectedFile.webViewLink && (
              <div className="p-4 sm:p-5 border-t border-zinc-200/80 dark:border-white/[0.08] flex justify-end">
                <a
                  href={selectedFile.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-4 rounded-xl bg-[#C9A24D] text-[#0F1115] text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <span>Ouvrir dans Google Drive</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4 Integrated Source Dossiers */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-medium text-zinc-900 dark:text-white">
            Dossiers intégrés dans l’application
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            4 fichiers sources analysés
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SOURCE_DOSSIERS.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => onOpenDossierTarget(doc.id)}
              className="text-left rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200/80 dark:border-white/[0.08] p-5 hover:border-[#C9A24D]/70 transition-colors space-y-2"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#8F6D22] dark:text-[#C9A24D] tabular-nums">
                  {doc.code}.
                </span>
                <span className="text-xs text-zinc-400">Ouvrir la section</span>
              </div>
              <div className="font-display text-lg font-medium text-zinc-900 dark:text-white">
                {doc.title}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                {doc.subtitle}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400 pt-1">
                {doc.sections.join(' · ')}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
