import { useStore } from '../context/storeHooks';

interface BrandLogoProps {
  variant?: 'navbar' | 'hero' | 'badge';
  className?: string;
}

/**
 * Preserva fielmente a identidade visual original da BRASA E FUMAÇA BURGUER:
 * - Imagem oficial fornecida pelo cliente (editável no painel admin via logo_url)
 * - Tipografia marcante laranja para BRASA E FUMAÇA, linha branca fina e BURGUER itálico à direita
 */
export function BrandLogo({ variant = 'navbar', className = '' }: BrandLogoProps) {
  const { settings } = useStore();
  const logoSrc = settings.logo_url || '/logo-brasa.jpg';

  if (variant === 'hero' || variant === 'badge') {
    return (
      <div className={`inline-flex max-w-full min-w-0 items-center gap-3 sm:gap-4 ${className}`}>
        <div
          className={`shrink-0 overflow-hidden rounded-xl border border-orange-500/30 bg-black shadow-lg shadow-black/70 ${
            variant === 'hero' ? 'h-16 w-16 sm:h-24 sm:w-24' : 'h-12 w-12 sm:h-14 sm:w-14'
          }`}
        >
          <img
            src={logoSrc}
            alt={`${settings.business_name} ${settings.subtitle}`}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex min-w-0 flex-col select-none">
          <span
            className={`font-display font-bold uppercase tracking-wide text-[#f5821f] leading-none break-words ${
              variant === 'hero'
                ? 'text-[clamp(1.2rem,5.2vw,1.875rem)] sm:text-3xl'
                : 'text-[clamp(1.05rem,4.4vw,1.25rem)] sm:text-xl'
            }`}
          >
            {settings.business_name}
          </span>
          <div className="my-1.5 h-[2px] w-full bg-white/90" />
          <span
            className={`font-display self-end font-bold italic uppercase tracking-widest text-[#f5821f] leading-none ${
              variant === 'hero' ? 'text-xs sm:text-base' : 'text-[11px] sm:text-xs'
            }`}
          >
            {settings.subtitle}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex max-w-full min-w-0 items-center gap-2.5 sm:gap-3 ${className}`}>
      <img
        src={logoSrc}
        alt={`${settings.business_name} ${settings.subtitle}`}
        className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-lg border border-orange-500/30 object-cover shadow-md"
      />
      <div className="flex min-w-0 flex-col select-none">
        <span className="font-display text-[clamp(0.875rem,3.8vw,1.125rem)] sm:text-lg font-bold uppercase tracking-wide text-[#f5821f] leading-none truncate">
          {settings.business_name}
        </span>
        <div className="my-1 h-[1.5px] w-full bg-white/85" />
        <span className="font-display self-end text-[10px] sm:text-[11px] font-bold italic uppercase tracking-widest text-[#f5821f] leading-none">
          {settings.subtitle}
        </span>
      </div>
    </div>
  );
}
