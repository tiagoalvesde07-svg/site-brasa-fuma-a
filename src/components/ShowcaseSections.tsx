import { Flame, Sparkles, Tag, Trophy } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/database';
import { ProductCard } from './ProductCard';

interface ShowcaseSectionsProps {
  onSelectProduct: (product: Product) => void;
}

function ProductRowSection({
  id,
  eyebrow,
  title,
  icon,
  products,
  onSelectProduct,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  icon: React.ReactNode;
  products: Product[];
  onSelectProduct: (product: Product) => void;
}) {
  if (products.length === 0) return null;

  return (
    <section id={id} className="py-14 sm:py-16 border-t border-zinc-900/90">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#f5821f]">
              {icon}
              <span>{eyebrow}</span>
            </div>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white">
              {title}
            </h2>
          </div>
          <a
            href="#cardapio"
            className="hidden sm:inline-block text-sm font-semibold text-zinc-400 hover:text-[#f5821f] transition-colors"
          >
            Ver cardápio completo →
          </a>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 6).map((product) => (
            <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function ShowcaseSections({ onSelectProduct }: ShowcaseSectionsProps) {
  const { products } = useStore();

  const featured = products.filter((p) => p.is_featured);
  const bestSellers = products.filter((p) => p.is_best_seller);
  const combos = products.filter((p) => p.is_combo);
  const promos = products.filter(
    (p) => p.is_promo || (p.promo_price != null && p.promo_price > 0 && p.promo_price < p.price)
  );

  return (
    <div className="bg-charcoal-texture">
      <ProductRowSection
        eyebrow="Seleção do Mestre"
        title="Destaques da Brasa"
        icon={<Flame className="h-4 w-4" />}
        products={featured}
        onSelectProduct={onSelectProduct}
      />

      <ProductRowSection
        eyebrow="Favoritos dos Clientes"
        title="Mais Vendidos"
        icon={<Trophy className="h-4 w-4" />}
        products={bestSellers}
        onSelectProduct={onSelectProduct}
      />

      <ProductRowSection
        eyebrow="Experiência Completa"
        title="Combos Especiais"
        icon={<Sparkles className="h-4 w-4" />}
        products={combos}
        onSelectProduct={onSelectProduct}
      />

      <ProductRowSection
        id="promocoes"
        eyebrow="Condições Especiais"
        title="Promoções Ativas"
        icon={<Tag className="h-4 w-4" />}
        products={promos}
        onSelectProduct={onSelectProduct}
      />
    </div>
  );
}
