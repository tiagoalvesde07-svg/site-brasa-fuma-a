import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download, Lock, Share, Smartphone } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function detectIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
  return isIos && isSafari;
}

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function InstallAppPage() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(() => isRunningStandalone());
  const [isIosSafari] = useState(() => detectIosSafari());

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setInstalled(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setInstalled(true);
    }
  };

  return (
    <div className="min-h-screen bg-charcoal-texture flex flex-col items-center justify-center px-4 py-12 text-zinc-100">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-zinc-800 bg-[#121215]/95 p-6 sm:p-8 shadow-2xl text-center">
        <div className="flex flex-col items-center space-y-3">
          <BrandLogo variant="badge" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#f5821f]">
            <Smartphone className="h-3.5 w-3.5" />
            Link Exclusivo do Proprietário
          </span>
          <h1 className="font-display text-2xl font-bold uppercase text-white">
            Instalar Aplicativo do Painel
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Instale o aplicativo administrativo no seu celular ou computador para acessar o painel
            diretamente pelo ícone, sem precisar digitar ou clicar em links toda hora.
          </p>
        </div>

        {installed ? (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 text-sm text-emerald-200 flex flex-col items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            <p className="font-bold">Aplicativo já instalado!</p>
            <p className="text-xs text-emerald-300/80">
              Você já pode abrir o Brasa e Fumaça diretamente pela tela inicial ou menu de apps.
            </p>
          </div>
        ) : deferredPrompt ? (
          <button
            type="button"
            onClick={handleInstall}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#f5821f] to-[#ea580c] px-5 py-3.5 text-sm font-bold text-black shadow-lg shadow-orange-600/20 transition hover:brightness-110 active:scale-[0.98]"
          >
            <Download className="h-5 w-5" />
            Instalar Aplicativo Agora
          </button>
        ) : isIosSafari ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-300 space-y-2 text-left">
            <p className="font-bold text-white">Como instalar no iPhone / iPad (Safari):</p>
            <p>
              1. Toque no ícone de compartilhar{' '}
              <Share className="inline h-4 w-4 text-[#f5821f]" /> na barra do Safari.
            </p>
            <p>
              2. Role e toque em <strong className="text-white">Adicionar à Tela de Início</strong>.
            </p>
            <p>
              3. Confirme em <strong className="text-white">Adicionar</strong>.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-400 space-y-1.5 text-left">
            <p className="font-semibold text-zinc-200">
              Botão automático aguardando o navegador:
            </p>
            <p>
              Abra este link no <strong className="text-white">Google Chrome</strong> (Android ou
              PC), <strong className="text-white">Microsoft Edge</strong> ou{' '}
              <strong className="text-white">Safari (iPhone)</strong>, ou use a opção{' '}
              <strong className="text-white">&ldquo;Instalar aplicativo&rdquo;</strong> no menu do
              navegador.
            </p>
          </div>
        )}

        <div className="pt-2 border-t border-zinc-800/80 flex flex-col gap-2.5">
          <Link
            to="/admin"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white transition hover:border-[#f5821f]"
          >
            <Lock className="h-3.5 w-3.5 text-[#f5821f]" />
            Acessar Painel Administrativo
          </Link>
        </div>
      </div>
    </div>
  );
}
