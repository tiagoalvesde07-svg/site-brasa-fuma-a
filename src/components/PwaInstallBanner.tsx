import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'brasa_pwa_install_dismissed';

function markBannerHidden() {
  try {
    localStorage.setItem(DISMISS_KEY, '1');
  } catch {
    // Ignora erro de storage
  }
}

export function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (dismissed) return;

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) return;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      markBannerHidden();
      setDeferredPrompt(null);
      setShowIosHint(false);
      setDismissed(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
    if (isIos && isSafari) {
      setShowIosHint(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [dismissed]);

  if (dismissed || (!deferredPrompt && !showIosHint)) return null;

  const handleDismiss = () => {
    markBannerHidden();
    setDismissed(true);
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      markBannerHidden();
      setDeferredPrompt(null);
      setDismissed(true);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-md rounded-2xl border border-orange-500/40 bg-[#141418]/95 p-4 shadow-2xl backdrop-blur-md">
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Fechar aviso de instalação"
        className="absolute top-3 right-3 text-zinc-400 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-3.5 pr-6">
        <img
          src="/icons/icon-192.png"
          alt="Brasa e Fumaça Burguer"
          className="h-12 w-12 rounded-xl border border-orange-500/30 object-cover shrink-0"
        />
        <div className="flex-1 space-y-1">
          <p className="text-sm font-bold text-white">Instalar Brasa e Fumaça</p>
          {deferredPrompt ? (
            <p className="text-xs text-zinc-400">
              Adicione à tela inicial para abrir o cardápio mais rápido.
            </p>
          ) : (
            <p className="text-xs text-zinc-400">
              No Safari, toque em <Share className="inline h-3.5 w-3.5 text-[#f5821f]" /> e depois
              em <strong className="text-zinc-200">Adicionar à Tela de Início</strong>.
            </p>
          )}
        </div>
      </div>

      {deferredPrompt && (
        <button
          type="button"
          onClick={handleInstall}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#f5821f] px-4 py-2 text-xs font-bold text-black hover:bg-orange-400"
        >
          <Download className="h-4 w-4" />
          Instalar Aplicativo
        </button>
      )}
    </div>
  );
}
