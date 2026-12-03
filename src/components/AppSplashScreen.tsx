import { useEffect, useState } from 'react';

function isStandaloneApp(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** Exibe a capinha de abertura ao iniciar o aplicativo PWA instalado. */
export function AppSplashScreen() {
  const [visible, setVisible] = useState(() => isStandaloneApp());
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;

    const fadeTimer = window.setTimeout(() => {
      setFading(true);
    }, 900);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 1300);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] bg-[#09090b] transition-opacity duration-400 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <img
        src="/images/app-splash.jpg"
        alt="Brasa e Fumaça Burguer"
        className="h-full w-full object-cover object-center"
      />
    </div>
  );
}
