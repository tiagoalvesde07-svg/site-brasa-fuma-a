import { useState } from 'react';
import {
  Check,
  ExternalLink,
  MapPin,
  Phone,
  Save,
  X,
} from 'lucide-react';
import {
  DELIVERY_MODE_LABELS,
  formatCurrency,
  PAYMENT_LABELS,
} from '../../lib/format';
import { updateOrderInternalNotes, updateOrderStatus } from '../../services/api';
import type { Order, OrderStatus } from '../../types/database';

const STATUS_CONFIG: Record<OrderStatus, { label: string; badge: string }> = {
  pending: { label: 'Pendente', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  accepted: { label: 'Aceito', badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40' },
  preparing: { label: 'Em preparação', badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40' },
  ready: { label: 'Pronto', badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40' },
  out_for_delivery: { label: 'Em entrega', badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' },
  completed: { label: 'Concluído', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
  cancelled: { label: 'Recusado / Cancelado', badge: 'bg-red-500/20 text-red-300 border-red-500/40' },
};

export function OrdersTab({
  orders,
  onRefresh,
}: {
  orders: Order[];
  onRefresh: () => Promise<void>;
}) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const filtered = orders.filter((o) =>
    statusFilter === 'all' ? true : o.status === statusFilter
  );

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setSavingId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      await onRefresh();
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNotes = async (orderId: string) => {
    setSavingId(orderId);
    try {
      await updateOrderInternalNotes(orderId, notesDraft[orderId] ?? '');
      await onRefresh();
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            statusFilter === 'all'
              ? 'bg-[#f5821f] text-black'
              : 'border border-zinc-800 bg-[#121215] text-zinc-300'
          }`}
        >
          Todos ({orders.length})
        </button>
        {(Object.keys(STATUS_CONFIG) as OrderStatus[]).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              statusFilter === st
                ? 'bg-[#f5821f] text-black'
                : 'border border-zinc-800 bg-[#121215] text-zinc-300'
            }`}
          >
            {STATUS_CONFIG[st].label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-12 text-center text-sm text-zinc-400">
          Nenhum pedido encontrado neste filtro.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const cfg = STATUS_CONFIG[order.status];
            const currentNotes =
              notesDraft[order.id] !== undefined ? notesDraft[order.id] : order.internal_notes;

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 space-y-4"
              >
                {/* Topo */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl font-bold text-[#f5821f]">
                        {order.order_number}
                      </span>
                      <span
                        className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${cfg.badge}`}
                      >
                        {cfg.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      {new Date(order.created_at).toLocaleString('pt-BR')} •{' '}
                      {DELIVERY_MODE_LABELS[order.delivery_mode]} •{' '}
                      {PAYMENT_LABELS[order.payment_method]}
                      {order.change_for ? ` (Troco p/ ${formatCurrency(order.change_for)})` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          disabled={savingId === order.id}
                          onClick={() => handleStatusChange(order.id, 'accepted')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                        >
                          <Check className="h-4 w-4" /> Aceitar
                        </button>
                        <button
                          type="button"
                          disabled={savingId === order.id}
                          onClick={() => handleStatusChange(order.id, 'cancelled')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-red-600/80 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-500"
                        >
                          <X className="h-4 w-4" /> Recusar
                        </button>
                      </>
                    )}

                    <select
                      value={order.status}
                      disabled={savingId === order.id}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-semibold text-white focus:border-[#f5821f] focus:outline-none"
                    >
                      {(Object.keys(STATUS_CONFIG) as OrderStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {STATUS_CONFIG[st].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Cliente & Endereço */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                      Cliente
                    </p>
                    <p className="font-semibold text-white">{order.customer_name}</p>
                    <p className="inline-flex items-center gap-1.5 text-zinc-300">
                      <Phone className="h-3.5 w-3.5 text-[#f5821f]" />
                      {order.customer_phone}
                    </p>
                    {order.customer_notes && (
                      <p className="mt-1 rounded-lg bg-zinc-900 px-3 py-2 text-xs text-amber-200">
                        Obs. cliente: {order.customer_notes}
                      </p>
                    )}
                  </div>

                  {order.delivery_mode === 'delivery' && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Entrega & Mapa
                      </p>
                      <p className="text-zinc-200">
                        {order.delivery_address_text}, nº {order.delivery_number}
                        {order.delivery_complement ? ` — ${order.delivery_complement}` : ''}
                      </p>
                      {order.delivery_reference && (
                        <p className="text-xs text-zinc-400">
                          Referência: {order.delivery_reference}
                        </p>
                      )}
                      {order.delivery_lat != null && order.delivery_lng != null && (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${order.delivery_lat},${order.delivery_lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/40 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-[#f5821f] hover:bg-orange-500/20"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          Abrir localização no mapa
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Itens do pedido */}
                <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">Itens</p>
                  {(order.order_items ?? []).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-4 border-b border-zinc-900 pb-2 last:border-none last:pb-0 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {item.quantity}x {item.product_name}
                        </p>
                        {Array.isArray(item.customizations) && item.customizations.length > 0 && (
                          <p className="text-xs text-zinc-400">
                            {item.customizations.map((c) => c.name).join(', ')}
                          </p>
                        )}
                        {item.notes && (
                          <p className="text-xs italic text-zinc-500">Obs: {item.notes}</p>
                        )}
                      </div>
                      <span className="font-semibold text-zinc-200">
                        {formatCurrency(item.total_price)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 border-t border-zinc-800 text-sm font-bold">
                    <span className="text-zinc-300">Total do Pedido</span>
                    <span className="text-[#f5821f]">{formatCurrency(order.total)}</span>
                  </div>
                </div>

                {/* Notas internas */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={currentNotes}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [order.id]: e.target.value }))
                    }
                    placeholder="Observação interna da equipe..."
                    className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={savingId === order.id}
                    onClick={() => handleSaveNotes(order.id)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-[#f5821f]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Salvar nota
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
