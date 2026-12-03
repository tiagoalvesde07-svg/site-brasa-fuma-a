import type { CartItem, DeliveryMode, PaymentMethod } from '../types/database';

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value || 0);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export const FALLBACK_WHATSAPP_NUMBER =
  (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.trim() || '';

export function sanitizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  // Se tiver 10 ou 11 dígitos (DDD + número brasileiro), prefixa 55 automaticamente
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

/** Resolve o número oficial do WhatsApp priorizando o painel administrativo e usando .env como fallback. */
export function resolveWhatsAppNumber(settingsNumber?: string | null): string {
  return sanitizeWhatsAppNumber(settingsNumber?.trim() || FALLBACK_WHATSAPP_NUMBER);
}

export function buildWhatsAppLink(phoneNumber: string, message: string): string {
  const clean = sanitizeWhatsAppNumber(phoneNumber);
  if (!clean) return '';
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  pix: 'Pix',
  cash: 'Dinheiro',
  card: 'Cartão (Entrega/Retirada)',
};

export const DELIVERY_MODE_LABELS: Record<DeliveryMode, string> = {
  delivery: 'Entrega',
  pickup: 'Retirada no estabelecimento',
};

export function buildOrderWhatsAppMessage(params: {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryMode: DeliveryMode;
  paymentMethod: PaymentMethod;
  changeFor?: number | null;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  total: number;
  addressText?: string;
  addressNumber?: string;
  addressComplement?: string;
  addressReference?: string;
  lat?: number | null;
  lng?: number | null;
  notes?: string;
}): string {
  const lines: string[] = [
    `*PEDIDO ${params.orderNumber} — BRASA E FUMAÇA BURGUER*`,
    '',
    `*Cliente:* ${params.customerName}`,
    `*Telefone:* ${params.customerPhone}`,
    `*Modalidade:* ${DELIVERY_MODE_LABELS[params.deliveryMode]}`,
    `*Pagamento:* ${PAYMENT_LABELS[params.paymentMethod]}${
      params.paymentMethod === 'cash' && params.changeFor
        ? ` (Troco para ${formatCurrency(params.changeFor)})`
        : ''
    }`,
    '',
    '*ITENS DO PEDIDO:*',
  ];

  params.items.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. *${item.quantity}x ${item.product.name}* — ${formatCurrency(item.totalPrice)}`
    );
    if (item.customizations.length > 0) {
      const grouped = item.customizations
        .map((c) => `${c.name}${c.priceDelta > 0 ? ` (+${formatCurrency(c.priceDelta)})` : ''}`)
        .join(', ');
      lines.push(`   _Personalizações:_ ${grouped}`);
    }
    if (item.notes.trim()) {
      lines.push(`   _Obs:_ ${item.notes.trim()}`);
    }
  });

  lines.push('');
  lines.push(`*Subtotal:* ${formatCurrency(params.subtotal)}`);
  if (params.deliveryMode === 'delivery') {
    lines.push(`*Taxa de entrega:* ${formatCurrency(params.deliveryFee)}`);
  }
  if (params.discountAmount > 0) {
    lines.push(`*Desconto:* -${formatCurrency(params.discountAmount)}`);
  }
  lines.push(`*TOTAL:* ${formatCurrency(params.total)}`);

  if (params.deliveryMode === 'delivery') {
    lines.push('');
    lines.push('*ENDEREÇO DE ENTREGA:*');
    const fullAddress = [
      params.addressText,
      params.addressNumber ? `nº ${params.addressNumber}` : '',
      params.addressComplement,
    ]
      .filter(Boolean)
      .join(', ');
    lines.push(fullAddress || 'Não informado');
    if (params.addressReference) {
      lines.push(`*Referência:* ${params.addressReference}`);
    }
    if (params.lat != null && params.lng != null) {
      lines.push(`*Localização:* https://maps.google.com/?q=${params.lat},${params.lng}`);
    }
  }

  if (params.notes?.trim()) {
    lines.push('');
    lines.push(`*Observações gerais:* ${params.notes.trim()}`);
  }

  return lines.join('\n');
}
