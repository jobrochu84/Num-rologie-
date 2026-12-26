export interface BoussoleNativeInterface {
  onThemeChanged?: (isDark: boolean) => void;
  copyText?: (text: string) => void;
  shareText?: (title: string, text: string) => void;
  openExternal?: (url: string) => void;
}

declare global {
  interface Window {
    BoussoleNative?: BoussoleNativeInterface;
    BoussoleHandleBack?: () => boolean;
  }
}

export function isNativeAndroid(): boolean {
  return typeof window !== 'undefined' && typeof window.BoussoleNative !== 'undefined';
}

export function syncNativeTheme(isDark: boolean): void {
  try {
    window.BoussoleNative?.onThemeChanged?.(isDark);
  } catch {
    // ignore bridge errors
  }
}

export function openExternalUrl(url: string): void {
  try {
    if (window.BoussoleNative?.openExternal) {
      window.BoussoleNative.openExternal(url);
      return;
    }
  } catch {
    // fallback below
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}
