import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const STORAGE_KEY_INSTALLED = 'irontrack_pwa_installed';

export type DetectedBrowser = 'chrome' | 'samsung' | 'yandex' | 'firefox' | 'opera' | 'edge' | 'safari' | 'other';

function getBrowserInfo(): { isAndroid: boolean; isIOS: boolean; browser: DetectedBrowser } {
  if (typeof navigator === 'undefined') {
    return { isAndroid: false, isIOS: false, browser: 'other' };
  }
  const ua = navigator.userAgent.toLowerCase();
  const isAndroid = /android/i.test(ua);
  const isIOS = /iphone|ipad|ipod/.test(ua);

  let browser: DetectedBrowser = 'other';
  if (/samsungbrowser/i.test(ua)) {
    browser = 'samsung';
  } else if (/yabrowser/i.test(ua)) {
    browser = 'yandex';
  } else if (/firefox|fxios/i.test(ua)) {
    browser = 'firefox';
  } else if (/opera|opr/i.test(ua)) {
    browser = 'opera';
  } else if (/edg/i.test(ua)) {
    browser = 'edge';
  } else if (/chrome|crios/i.test(ua)) {
    browser = 'chrome';
  } else if (isIOS) {
    browser = 'safari';
  }

  return { isAndroid, isIOS, browser };
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const stored = localStorage.getItem(STORAGE_KEY_INSTALLED) === 'true';
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    return stored || Boolean(isStandalone);
  });
  const [browserInfo, setBrowserInfo] = useState(() => getBrowserInfo());

  const markAsInstalled = () => {
    setIsInstalled(true);
    try {
      localStorage.setItem(STORAGE_KEY_INSTALLED, 'true');
      window.dispatchEvent(new Event('pwa-installed-sync'));
    } catch {}
  };

  useEffect(() => {
    setBrowserInfo(getBrowserInfo());

    // Detect standalone mode (running as installed PWA from home screen or app launcher)
    const isStandalone =
      typeof window !== 'undefined' &&
      (window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true);

    if (isStandalone) {
      markAsInstalled();
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      markAsInstalled();
      setDeferredPrompt(null);
    };

    const handleSync = () => {
      setIsInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('storage', handleSync);
    window.addEventListener('pwa-installed-sync', handleSync);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('pwa-installed-sync', handleSync);
    };
  }, []);

  const promptInstall = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        markAsInstalled();
        setDeferredPrompt(null);
        return true;
      }
    } catch (err) {
      console.error('Install prompt error:', err);
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS: browserInfo.isIOS,
    isAndroid: browserInfo.isAndroid,
    detectedBrowser: browserInfo.browser,
    promptInstall,
    markAsInstalled,
  };
}
