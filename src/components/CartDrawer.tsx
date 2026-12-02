import { useState } from 'react';
import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
  Tag,
  Edit3,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../lib/format';
import { validateCouponCode } from '../services/api';
import type { CartItem } from '../types/database';

interface CartDrawerProps {
  onEditItem: (item: CartItem) => void;
  onProceedCheckout: () => void;
}

export function CartDrawer({ onEditItem, onProceedCheckout }: CartDrawerProps) {
  const { settings } = useStore();
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateItemQuantity,
    removeItem,
    subtotal,
    appliedCoupon,
    setAppliedCoupon,
    calculateDiscount,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  if (!isCartOpen) return null;

  const discount = calculateDiscount(subtotal);
  const estimatedTotal = Math.max(0, subtotal - discount);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      const coupon = await validateCouponCode(couponInput, subtotal);
      setAppliedCoupon(coupon);
      setCouponInput('');
    } catch (err) {
      setCouponError(err instanceof Error ? err.message : 'Cupom inválido.');
    } finally {
      setCouponLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-zinc-800 bg-[#101013] shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Carrinho de compras"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#f5821f]" />
            <h2 className="font-display text-xl font-bold uppercase text-white">Seu Pedido</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Fechar carrinho"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Lista de itens */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-12 w-12 text-zinc-700 mb-3" />
              <p className="text-base font-semibold text-zinc-200">Seu carrinho está vazio</p>
              <p className="mt-1 text-sm text-zinc-500">
                Explore o cardápio e adicione seus burgers favoritos.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartItemId}
                className="rounded-2xl border border-zinc-800 bg-[#16161a] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-white">{item.product.name}</h3>
                    <p className="text-xs text-[#f5821f] font-medium">
                      {formatCurrency(item.unitPrice)} cada
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.cartItemId)}
                    aria-label={`Remover ${item.product.name}`}
                    className="text-zinc-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {item.customizations.length > 0 && (
                  <ul className="text-xs text-zinc-400 space-y-0.5">
                    {item.customizations.map((c) => (
                      <li key={c.optionId}>
                        • {c.name}
                        {c.priceDelta > 0 ? ` (+${formatCurrency(c.priceDelta)})` : ''}
                      </li>
                    ))}
                  </ul>
                )}

                {item.notes && (
                  <p className="text-xs italic text-zinc-400 bg-zinc-900/70 rounded-lg px-2.5 py-1.5">
                    Obs: {item.notes}
                  </p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-lg border border-zinc-700 bg-zinc-900">
                      <button
                        type="button"
                        onClick={() => updateItemQuantity(item.cartItemId, item.quantity - 1)}
                        aria-label="Diminuir quantidade"
                        className="p-1.5 text-zinc-300 hover:text-white"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateItemQuantity(item.cartItemId, item.quantity + 1)}
                        aria-label="Aumentar quantidade"
                        className="p-1.5 text-zinc-300 hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-zinc-400 hover:bg-zinc-900 hover:text-[#f5821f]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Editar
                    </button>
                  </div>

                  <span className="text-sm font-bold text-white">
                    {formatCurrency(item.totalPrice)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Rodapé com cupom e totais */}
        {items.length > 0 && (
          <div className="border-t border-zinc-800 bg-[#0d0d10] p-6 space-y-4">
            {settings.coupons_enabled && (
              <div className="space-y-2">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-200">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Tag className="h-3.5 w-3.5" />
                      Cupom {appliedCoupon.code} aplicado
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      className="text-emerald-300 hover:text-white underline"
                    >
                      Remover
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Cupom de desconto"
                      className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white uppercase placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-[#f5821f] disabled:opacity-50"
                    >
                      {couponLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Aplicar'}
                    </button>
                  </form>
                )}
                {couponError && <p className="text-xs text-red-400">{couponError}</p>}
              </div>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Desconto</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400 text-xs">
                <span>Taxa de entrega</span>
                <span>Calculada no checkout</span>
              </div>
              <div className="flex justify-between border-t border-zinc-800 pt-2 text-base font-bold text-white">
                <span>Total parcial</span>
                <span className="text-[#f5821f]">{formatCurrency(estimatedTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedCheckout}
              disabled={!settings.orders_enabled}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5821f] to-[#ea580c] px-5 py-3.5 text-sm font-bold text-black shadow-lg shadow-orange-600/20 transition hover:brightness-110 disabled:opacity-50"
            >
              Finalizar Pedido
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
