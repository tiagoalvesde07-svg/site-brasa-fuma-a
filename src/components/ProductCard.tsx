import { Flame, Plus, Sparkles, Tag, Heart } from 'lucide-react';
import { formatCurrency } from '../lib/format';
import type { Product } from '../types/database';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const hasPromo = product.promo_price != null && product.promo_price > 0 && product.promo_price < product.price;
  const effectivePrice = hasPromo ? product.promo_price! : product.price;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#121215] transition-all duration-300 ${
        product.is_available
          ? 'border-zinc-800/90 hover:border-orange-500/45 hover:-translate-y-1 hover:shadow-2xl hover:shadow-orange-950/30'
          : 'border-zinc-900 opacity-65'
      }`}
    >
      {/* Imagem 4:3 */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-950">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-zinc-600">
            <Flame className="h-10 w-10" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#121215] via-transparent to-black/25" />

        {/* Etiquetas */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.is_best_seller && (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-black shadow">
              <Flame className="h-3 w-3" /> Mais vendido
            </span>
          )}
          {product.is_house_favorite && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-black shadow">
              <Heart className="h-3 w-3" /> Queridinho
            </span>
          )}
          {product.is_new && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-black shadow">
              <Sparkles className="h-3 w-3" /> Novidade
            </span>
          )}
          {(product.is_promo || hasPromo) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow">
              <Tag className="h-3 w-3" /> Promoção
            </span>
          )}
        </div>

        {!product.is_available && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-[2px]">
            <span className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-zinc-300">
              Indisponível no momento
            </span>
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        <div className="space-y-2">
          <h3 className="font-display text-xl font-bold tracking-wide text-white group-hover:text-[#f5821f] transition-colors">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-sm text-zinc-400 line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          )}
          {product.ingredients && (
            <p className="text-xs text-zinc-500 line-clamp-2">
              <span className="font-semibold text-zinc-400">Ingredientes:</span>{' '}
              {product.ingredients}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
          <div className="flex flex-col">
            {hasPromo && (
              <span className="text-xs text-zinc-500 line-through">
                {formatCurrency(product.price)}
              </span>
            )}
            <span className="text-xl font-bold text-[#f5821f]">
              {formatCurrency(effectivePrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={!product.is_available}
            onClick={() => onSelect(product)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#f5821f] px-4 py-2.5 text-xs sm:text-sm font-bold text-black transition hover:bg-orange-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
          >
            <Plus className="h-4 w-4" />
            Adicionar ao pedido
          </button>
        </div>
      </div>
    </article>
  );
}
