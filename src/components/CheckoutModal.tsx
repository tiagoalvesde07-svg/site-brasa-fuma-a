import { useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MessageCircle,
  Store,
  Truck,
  X,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '../context/cartHooks';
import { useStore } from '../context/storeHooks';
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppLink,
  formatCurrency,
  PAYMENT_LABELS,
  resolveWhatsAppNumber,
} from '../lib/format';
import { submitPublicOrder } from '../services/api';
import type { CartItem, DeliveryMode, PaymentMethod } from '../types/database';
import { LocationPicker } from './LocationPicker';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ConfirmedOrderSummary {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryMode: DeliveryMode;
  paymentMethod: PaymentMethod;
  changeFor: number | null;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  total: number;
  addressText: string;
  addressNumber: string;
  addressComplement: string;
  addressReference: string;
  lat: number | null;
  lng: number | null;
  notes: string;
}

export function CheckoutModal({ isOpen, onClose }: CheckoutModalProps) {
  const { settings } = useStore();
  const { items, subtotal, appliedCoupon, calculateDiscount, clearCart, setIsCartOpen } =
    useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings.payment_methods[0] || 'pix'
  );
  const [changeFor, setChangeFor] = useState('');

  const [addressText, setAddressText] = useState('');
  const [addressNumber, setAddressNumber] = useState('');
  const [addressComplement, setAddressComplement] = useState('');
  const [addressReference, setAddressReference] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [customerNotes, setCustomerNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrderSummary | null>(null);

  if (!isOpen) return null;

  const deliveryFee = deliveryMode === 'delivery' ? settings.delivery_fee : 0;
  const discountAmount = calculateDiscount(subtotal);
  const total = Math.max(0, subtotal + deliveryFee - discountAmount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError('Seu carrinho está vazio.');
      return;
    }

    if (customerName.trim().length < 2) {
      setError('Informe seu nome completo.');
      return;
    }

    const phoneDigits = customerPhone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setError('Informe um telefone/WhatsApp válido com DDD.');
      return;
    }

    if (settings.min_order_value > 0 && subtotal < settings.min_order_value) {
      setError(
        `O pedido mínimo para este estabelecimento é de ${formatCurrency(settings.min_order_value)}.`
      );
      return;
    }

    if (deliveryMode === 'delivery') {
      if (!addressText.trim()) {
        setError('Informe o endereço de entrega ou utilize a localização automática.');
        return;
      }
      if (!addressNumber.trim()) {
        setError('Informe o número do endereço de entrega.');
        return;
      }
    }

    const parsedChange =
      paymentMethod === 'cash' && changeFor.trim()
        ? Number(changeFor.replace(',', '.'))
        : null;

    if (paymentMethod === 'cash' && parsedChange != null && (isNaN(parsedChange) || parsedChange < total)) {
      setError('O valor para troco deve ser maior ou igual ao total do pedido.');
      return;
    }

    setSubmitting(true);
    try {
      const snapshotItems = [...items];
      const result = await submitPublicOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryMode,
        paymentMethod,
        changeFor: parsedChange,
        subtotal,
        deliveryFee,
        discountAmount,
        couponCode: appliedCoupon?.code ?? null,
        total,
        deliveryAddressText: deliveryMode === 'delivery' ? addressText.trim() : '',
        deliveryNumber: deliveryMode === 'delivery' ? addressNumber.trim() : '',
        deliveryComplement: deliveryMode === 'delivery' ? addressComplement.trim() : '',
        deliveryReference: deliveryMode === 'delivery' ? addressReference.trim() : '',
        deliveryLat: deliveryMode === 'delivery' ? lat : null,
        deliveryLng: deliveryMode === 'delivery' ? lng : null,
        customerNotes: customerNotes.trim(),
        items: snapshotItems,
      });

      setConfirmedOrder({
        orderNumber: result.order_number,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryMode,
        paymentMethod,
        changeFor: parsedChange,
        items: snapshotItems,
        subtotal,
        deliveryFee,
        discountAmount,
        total,
        addressText: addressText.trim(),
        addressNumber: addressNumber.trim(),
        addressComplement: addressComplement.trim(),
        addressReference: addressReference.trim(),
        lat,
        lng,
        notes: customerNotes.trim(),
      });

      clearCart();
      setIsCartOpen(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível registrar seu pedido. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseAll = () => {
    setConfirmedOrder(null);
    setError(null);
    onClose();
  };

  const effectiveWhatsApp = resolveWhatsAppNumber(settings.whatsapp_number);
  const whatsappOrderUrl =
    confirmedOrder && effectiveWhatsApp
      ? buildWhatsAppLink(
          effectiveWhatsApp,
          buildOrderWhatsAppMessage(confirmedOrder)
        )
      : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Finalização do pedido"
    >
      <div className="relative flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border border-zinc-800 bg-[#121215] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            {confirmedOrder ? 'Pedido Registrado' : 'Finalizar Pedido'}
          </h2>
          <button
            type="button"
            onClick={handleCloseAll}
            aria-label="Fechar checkout"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tela de Confirmação */}
        {confirmedOrder ? (
          <div className="overflow-y-auto p-6 sm:p-8 space-y-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-[#f5821f]">
                Pedido Confirmado no Sistema
              </p>
              <h3 className="font-display text-3xl font-bold text-white">
                Número {confirmedOrder.orderNumber}
              </h3>
              <p className="text-sm text-zinc-300">
                Obrigado, <strong>{confirmedOrder.customerName}</strong>! Seu pedido foi registrado
                em nosso banco de dados e já aparece para nossa equipe.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-left text-sm space-y-2">
              <div className="flex justify-between text-zinc-400">
                <span>Modalidade:</span>
                <span className="font-semibold text-white">
                  {confirmedOrder.deliveryMode === 'delivery' ? 'Entrega' : 'Retirada'}
                </span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Pagamento:</span>
                <span className="font-semibold text-white">
                  {PAYMENT_LABELS[confirmedOrder.paymentMethod]}
                </span>
              </div>
              <div className="flex justify-between border-t border-zinc-800 pt-2 text-base font-bold">
                <span className="text-white">Total:</span>
                <span className="text-[#f5821f]">{formatCurrency(confirmedOrder.total)}</span>
              </div>
            </div>

            {whatsappOrderUrl ? (
              <div className="space-y-2">
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-5 w-5" />
                  Abrir resumo do pedido no WhatsApp
                </a>
                <p className="text-xs text-zinc-400">
                  Clique acima para abrir a conversa oficial no WhatsApp com o resumo preenchido e
                  enviar para nossa equipe.
                </p>
              </div>
            ) : (
              <p className="text-xs text-zinc-500">
                WhatsApp do estabelecimento não configurado no painel administrativo.
              </p>
            )}

            <button
              type="button"
              onClick={handleCloseAll}
              className="w-full rounded-xl border border-zinc-700 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-zinc-900"
            >
              Voltar ao cardápio
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6 space-y-6">
            {/* Dados do cliente */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Seu nome *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nome completo"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Telefone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
                />
              </div>
            </div>

            {/* Modalidade */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Modalidade do pedido *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMode('delivery')}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${
                    deliveryMode === 'delivery'
                      ? 'border-[#f5821f] bg-orange-500/15 text-[#f5821f]'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-300'
                  }`}
                >
                  <Truck className="h-4 w-4" />
                  Entrega
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMode('pickup')}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${
                    deliveryMode === 'pickup'
                      ? 'border-[#f5821f] bg-orange-500/15 text-[#f5821f]'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-300'
                  }`}
                >
                  <Store className="h-4 w-4" />
                  Retirada
                </button>
              </div>
            </div>

            {/* Endereço e Localização */}
            {deliveryMode === 'delivery' && (
              <div className="space-y-4 rounded-2xl border border-zinc-800/90 bg-zinc-950/60 p-4">
                <LocationPicker
                  addressText={addressText}
                  lat={lat}
                  lng={lng}
                  onLocationChange={(loc) => {
                    setAddressText(loc.addressText);
                    setLat(loc.lat);
                    setLng(loc.lng);
                  }}
                />

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-300">
                    Rua / Avenida / Bairro *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressText}
                    onChange={(e) => setAddressText(e.target.value)}
                    placeholder="Ex: Rua das Brasas, Centro"
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-300">Número *</label>
                    <input
                      type="text"
                      required
                      value={addressNumber}
                      onChange={(e) => setAddressNumber(e.target.value)}
                      placeholder="Nº"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-300">
                      Complemento
                    </label>
                    <input
                      type="text"
                      value={addressComplement}
                      onChange={(e) => setAddressComplement(e.target.value)}
                      placeholder="Apto, bloco..."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-300">Referência</label>
                    <input
                      type="text"
                      value={addressReference}
                      onChange={(e) => setAddressReference(e.target.value)}
                      placeholder="Próximo a..."
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Forma de Pagamento */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Forma de pagamento *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {settings.payment_methods.map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-semibold transition ${
                      paymentMethod === method
                        ? 'border-[#f5821f] bg-orange-500/15 text-[#f5821f]'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-300'
                    }`}
                  >
                    {PAYMENT_LABELS[method]}
                  </button>
                ))}
              </div>

              {paymentMethod === 'cash' && (
                <div className="pt-2">
                  <label className="block text-xs text-zinc-400 mb-1">
                    Precisa de troco para quanto? (opcional)
                  </label>
                  <input
                    type="text"
                    value={changeFor}
                    onChange={(e) => setChangeFor(e.target.value)}
                    placeholder="Ex: 100,00"
                    className="w-full sm:w-48 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Observações gerais */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Observações do pedido
              </label>
              <textarea
                rows={2}
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="Alguma instrução especial para entrega ou preparo?"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
              />
            </div>

            {/* Resumo transparente */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Itens ({items.reduce((a, b) => a + b.quantity, 0)})</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {deliveryMode === 'delivery' && (
                <div className="flex justify-between text-zinc-400">
                  <span>Taxa de entrega</span>
                  <span>{formatCurrency(deliveryFee)}</span>
                </div>
              )}
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Desconto ({appliedCoupon?.code})</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-zinc-800 pt-2 text-base font-bold text-white">
                <span>Total a pagar</span>
                <span className="text-[#f5821f]">{formatCurrency(total)}</span>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5821f] to-[#ea580c] px-6 py-3.5 text-base font-bold text-black shadow-lg shadow-orange-600/20 transition hover:brightness-110 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Registrando pedido...
                </>
              ) : (
                `Confirmar Pedido • ${formatCurrency(total)}`
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
