import { useStore } from '../context/StoreContext';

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
      <div className={`inline-flex items-center gap-4 ${className}`}>
        <div
          className={`overflow-hidden rounded-xl border border-orange-500/30 bg-black shadow-lg shadow-black/70 ${
            variant === 'hero' ? 'h-20 w-20 sm:h-24 sm:w-24' : 'h-14 w-14'
          }`}
        >
          <img
            src={logoSrc}
            alt={`${settings.business_name} ${settings.subtitle}`}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col select-none">
          <span
            className={`font-display font-bold uppercase tracking-wide text-[#f5821f] leading-none ${
              variant === 'hero' ? 'text-2xl sm:text-3xl' : 'text-xl'
            }`}
          >
            {settings.business_name}
          </span>
          <div className="my-1.5 h-[2px] w-full bg-white/90" />
          <span
            className={`font-display self-end font-bold italic uppercase tracking-widest text-[#f5821f] leading-none ${
              variant === 'hero' ? 'text-sm sm:text-base' : 'text-xs'
            }`}
          >
            {settings.subtitle}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <img
        src={logoSrc}
        alt={`${settings.business_name} ${settings.subtitle}`}
        className="h-10 w-10 rounded-lg border border-orange-500/30 object-cover shadow-md"
      />
      <div className="flex flex-col select-none">
        <span className="font-display text-base sm:text-lg font-bold uppercase tracking-wide text-[#f5821f] leading-none">
          {settings.business_name}
        </span>
        <div className="my-1 h-[1.5px] w-full bg-white/85" />
        <span className="font-display self-end text-[11px] font-bold italic uppercase tracking-widest text-[#f5821f] leading-none">
          {settings.subtitle}
        </span>
      </div>
    </div>
  );
}
