import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="min-h-[34px] px-3 rounded-xl border border-[#C9A24D]/60 bg-[#C9A24D]/15 text-[#8F6D22] dark:text-[#C9A24D] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#C9A24D] hover:text-[#0F1115] transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span>Installer l’app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[34px] px-3 rounded-xl border border-[#C9A24D]/60 bg-[#C9A24D]/15 text-[#8F6D22] dark:text-[#C9A24D] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#C9A24D] hover:text-[#0F1115] transition-colors whitespace-nowrap shrink-0"
        >
          <Share className="h-3.5 w-3.5 shrink-0" />
          <span>Installer</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#171A21] border border-zinc-200 dark:border-white/[0.10] p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl font-medium text-zinc-900 dark:text-white">
                  Installer Boussole sur iOS
                </h3>
                <button
                  type="button"
                  aria-label="Fermer"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed list-decimal list-inside">
                <li>
                  Touchez le bouton <strong className="text-zinc-900 dark:text-white">Partager</strong> dans la barre de Safari.
                </li>
                <li>
                  Faites défiler et sélectionnez{' '}
                  <strong className="text-zinc-900 dark:text-white">Sur l’écran d’accueil</strong>.
                </li>
                <li>
                  Confirmez en touchant <strong className="text-zinc-900 dark:text-white">Ajouter</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[40px] rounded-xl bg-[#C9A24D] text-[#0F1115] text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-6 left-4 sm:left-6 z-40 inline-flex items-center gap-2 rounded-xl bg-[#171A21] border border-[#F59E0B]/50 px-3.5 py-2 text-xs font-medium text-[#F59E0B] shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Mode hors ligne — données en cache actives</span>
    </div>
  );
};
