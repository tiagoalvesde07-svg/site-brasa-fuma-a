import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X, Flame } from 'lucide-react';
import { useCart } from '../context/cartHooks';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { label: 'Início', href: '#inicio' },
  { label: 'Cardápio', href: '#cardapio' },
  { label: 'Promoções', href: '#promocoes' },
  { label: 'Sobre nós', href: '#sobre' },
  { label: 'Contato', href: '#contato' },
];

export function Navbar({ onOpenOrder }: { onOpenOrder: () => void }) {
  const { totalItemsCount, setIsCartOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#09090b]/92 backdrop-blur-md border-b border-zinc-800/80 shadow-xl shadow-black/40 py-2.5'
          : 'bg-gradient-to-b from-black/85 via-black/50 to-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <a href="#inicio" aria-label="Ir para o início" className="min-w-0 focus:outline-none">
          <BrandLogo variant="navbar" />
        </a>

        {/* Navegação Desktop */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-zinc-300 transition-colors hover:text-[#f5821f]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Ações */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Abrir carrinho (${totalItemsCount} itens)`}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/90 text-zinc-100 transition hover:border-orange-500/60 hover:text-[#f5821f]"
          >
            <ShoppingBag className="h-5 w-5" />
            {totalItemsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f5821f] px-1 text-[11px] font-bold text-black shadow">
                {totalItemsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenOrder}
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f5821f] to-[#ea580c] px-4 py-2.5 text-sm font-semibold text-black shadow-lg shadow-orange-600/20 transition hover:brightness-110 active:scale-[0.98]"
          >
            <Flame className="h-4 w-4" />
            Fazer Pedido
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/90 text-zinc-200 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-800 bg-[#09090b]/98 backdrop-blur-lg px-4 py-5 space-y-3">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-base font-medium text-zinc-200 hover:bg-zinc-900 hover:text-[#f5821f]"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenOrder();
            }}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5821f] to-[#ea580c] px-4 py-3 text-sm font-bold text-black"
          >
            <Flame className="h-4 w-4" />
            Fazer Meu Pedido
          </button>
        </div>
      )}
    </header>
  );
}
