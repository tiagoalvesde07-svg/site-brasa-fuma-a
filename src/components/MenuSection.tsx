import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Tag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/database';
import { ProductCard } from './ProductCard';

interface MenuSectionProps {
  onSelectProduct: (product: Product) => void;
}

export function MenuSection({ onSelectProduct }: MenuSectionProps) {
  const { categories, products, loading } = useStore();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyPromos, setOnlyPromos] = useState(false);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (selectedCategoryId !== 'all' && product.category_id !== selectedCategoryId) {
        return false;
      }
      if (onlyPromos) {
        const hasPromo =
          product.is_promo ||
          (product.promo_price != null && product.promo_price > 0 && product.promo_price < product.price);
        if (!hasPromo) return false;
      }
      if (query) {
        const haystack = `${product.name} ${product.description} ${product.ingredients}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [products, selectedCategoryId, onlyPromos, searchQuery]);

  return (
    <section id="cardapio" className="py-16 sm:py-20 bg-[#09090b] border-t border-zinc-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#f5821f]">
              Cardápio Digital
            </span>
            <h2 className="mt-1 font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white">
              Escolha o Seu Burger
            </h2>
          </div>

          {/* Busca e filtro rápido */}
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar burger, ingrediente..."
                aria-label="Buscar no cardápio"
                className="w-full rounded-xl border border-zinc-800 bg-[#121215] py-2.5 pl-10 pr-9 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpar busca"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOnlyPromos((prev) => !prev)}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                onlyPromos
                  ? 'border-[#f5821f] bg-orange-500/15 text-[#f5821f]'
                  : 'border-zinc-800 bg-[#121215] text-zinc-300 hover:border-zinc-700'
              }`}
            >
              <Tag className="h-4 w-4" />
              Promoções
            </button>
          </div>
        </div>

        {/* Barra de categorias */}
        <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategoryId('all')}
            className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition ${
              selectedCategoryId === 'all'
                ? 'bg-[#f5821f] text-black shadow-lg shadow-orange-600/20'
                : 'border border-zinc-800 bg-[#121215] text-zinc-300 hover:border-zinc-700 hover:text-white'
            }`}
          >
            Todos
          </button>
          {activeCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategoryId(cat.id)}
              className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition ${
                selectedCategoryId === cat.id
                  ? 'bg-[#f5821f] text-black shadow-lg shadow-orange-600/20'
                  : 'border border-zinc-800 bg-[#121215] text-zinc-300 hover:border-zinc-700 hover:text-white'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Grid de produtos */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-96 animate-pulse rounded-2xl border border-zinc-800 bg-[#121215]"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-[#121215] py-16 px-4 text-center">
            <SlidersHorizontal className="h-10 w-10 text-zinc-600 mb-3" />
            <h3 className="text-lg font-semibold text-white">Nenhum produto encontrado</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Tente limpar os filtros ou buscar por outro termo.
            </p>
            {(selectedCategoryId !== 'all' || searchQuery || onlyPromos) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryId('all');
                  setSearchQuery('');
                  setOnlyPromos(false);
                }}
                className="mt-4 rounded-xl border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 hover:border-[#f5821f]"
              >
                Mostrar todo o cardápio
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
