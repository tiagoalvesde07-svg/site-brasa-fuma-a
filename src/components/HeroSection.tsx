import { ArrowDown, Flame, AlertTriangle } from 'lucide-react';
import { useStore } from '../context/storeHooks';
import { BrandLogo } from './BrandLogo';

const EMBER_PARTICLES = [
  { left: '12%', delay: '0s', duration: '5.5s', size: 'h-1.5 w-1.5' },
  { left: '28%', delay: '1.4s', duration: '6.8s', size: 'h-1 w-1' },
  { left: '48%', delay: '0.8s', duration: '5.9s', size: 'h-1.5 w-1.5' },
  { left: '67%', delay: '2.1s', duration: '7.2s', size: 'h-1 w-1' },
  { left: '84%', delay: '0.5s', duration: '6.1s', size: 'h-1.5 w-1.5' },
];

export function HeroSection({ onStartOrder }: { onStartOrder: () => void }) {
  const { settings } = useStore();

  return (
    <section
      id="inicio"
      className="relative min-h-[92vh] flex items-center overflow-hidden bg-[#09090b] pt-24 pb-16"
    >
      {/* Fotografia principal cinematográfica */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-burger.jpg"
          alt="Hambúrguer artesanal grelhado na brasa da Brasa e Fumaça Burguer"
          className="h-full w-full object-cover object-center opacity-55 scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/85 to-[#09090b]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-black/50" />
      </div>

      {/* Camada sutil de fumaça animada */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-24 h-[420px] w-[620px] rounded-full bg-orange-500/10 blur-[110px] animate-smoke"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 right-0 h-[320px] w-[420px] rounded-full bg-zinc-400/10 blur-[120px] animate-smoke"
      />

      {/* Partículas sutis de brasas */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 overflow-hidden">
        {EMBER_PARTICLES.map((ember, index) => (
          <span
            key={index}
            style={{
              left: ember.left,
              animationDelay: ember.delay,
              animationDuration: ember.duration,
            }}
            className={`absolute bottom-0 rounded-full bg-orange-400/80 blur-[0.5px] animate-ember ${ember.size}`}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-6">
          {/* Aviso administrativo configurável */}
          {settings.customer_notice && (
            <div className="inline-flex items-start gap-2.5 rounded-xl border border-orange-500/35 bg-orange-950/40 px-4 py-2.5 text-xs sm:text-sm text-orange-200 backdrop-blur-sm">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#f5821f] mt-0.5" />
              <span>{settings.customer_notice}</span>
            </div>
          )}

          {!settings.orders_enabled && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-950/60 px-4 py-2 text-sm font-medium text-red-200">
              Pedidos temporariamente pausados no momento.
            </div>
          )}

          <div>
            <BrandLogo variant="hero" />
          </div>

          <h1 className="font-display text-[clamp(2rem,8.5vw,3.75rem)] sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-white leading-[1.05]">
            Fogo, Brasa e{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f5821f] to-amber-400">
              Sabor Artesanal
            </span>{' '}
            de Verdade.
          </h1>

          <p className="text-base sm:text-lg text-zinc-300 leading-relaxed max-w-xl">
            Blends selecionados grelhados na brasa real, pão tostado na hora e ingredientes frescos
            preparados para entregar uma experiência marcante em cada mordida.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#cardapio"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/80 px-6 py-3.5 text-sm sm:text-base font-semibold text-white backdrop-blur-sm transition hover:border-orange-500/60 hover:bg-zinc-900"
            >
              Explorar cardápio
              <ArrowDown className="h-4 w-4 text-[#f5821f]" />
            </a>

            <button
              type="button"
              onClick={onStartOrder}
              disabled={!settings.orders_enabled}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f5821f] to-[#ea580c] px-7 py-3.5 text-sm sm:text-base font-bold text-black shadow-xl shadow-orange-600/25 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Flame className="h-5 w-5" />
              Fazer meu pedido
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
