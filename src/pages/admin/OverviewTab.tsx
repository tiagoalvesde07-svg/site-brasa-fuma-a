import { useMemo } from 'react';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { formatCurrency } from '../../lib/format';
import type { Order } from '../../types/database';

export function OverviewTab({ orders }: { orders: Order[] }) {
  const stats = useMemo(() => {
    const counts = {
      total: orders.length,
      pending: 0,
      accepted: 0,
      preparing: 0,
      ready: 0,
      out_for_delivery: 0,
      completed: 0,
      cancelled: 0,
    };

    let revenue = 0;
    const productSales = new Map<string, { name: string; qty: number; total: number }>();

    orders.forEach((order) => {
      counts[order.status] = (counts[order.status] || 0) + 1;
      if (order.status !== 'cancelled') {
        revenue += order.total;
        (order.order_items ?? []).forEach((item) => {
          const prev = productSales.get(item.product_name) ?? {
            name: item.product_name,
            qty: 0,
            total: 0,
          };
          prev.qty += item.quantity;
          prev.total += item.total_price;
          productSales.set(item.product_name, prev);
        });
      }
    });

    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return { counts, revenue, topProducts };
  }, [orders]);

  const cards = [
    {
      label: 'Pedidos Recebidos',
      value: stats.counts.total,
      icon: ShoppingBag,
      color: 'text-white',
    },
    {
      label: 'Pendentes',
      value: stats.counts.pending,
      icon: Clock,
      color: 'text-amber-400',
    },
    {
      label: 'Em Preparação',
      value: stats.counts.accepted + stats.counts.preparing,
      icon: ChefHat,
      color: 'text-orange-400',
    },
    {
      label: 'Prontos',
      value: stats.counts.ready,
      icon: Package,
      color: 'text-sky-400',
    },
    {
      label: 'Em Entrega',
      value: stats.counts.out_for_delivery,
      icon: Truck,
      color: 'text-indigo-400',
    },
    {
      label: 'Concluídos',
      value: stats.counts.completed,
      icon: CheckCircle2,
      color: 'text-emerald-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Faturamento + KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 rounded-2xl border border-orange-500/30 bg-gradient-to-br from-[#18130e] to-[#121215] p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#f5821f]">
              Faturamento Registrado
            </span>
            <DollarSign className="h-5 w-5 text-[#f5821f]" />
          </div>
          <p className="mt-3 font-display text-4xl font-bold text-white">
            {formatCurrency(stats.revenue)}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Soma dos pedidos válidos registrados no banco de dados (exclui cancelados).
          </p>
        </div>

        {cards.slice(0, 2).map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {card.label}
                </span>
                <Icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <p className={`mt-3 font-display text-3xl font-bold ${card.color}`}>{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.slice(2).map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {card.label}
                </span>
                <Icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <p className={`mt-3 font-display text-3xl font-bold ${card.color}`}>{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Produtos mais vendidos */}
      <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-6">
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-[#f5821f]" />
          <h3 className="font-display text-xl font-bold uppercase text-white">
            Produtos Mais Vendidos (Dados Reais)
          </h3>
        </div>

        {stats.topProducts.length === 0 ? (
          <p className="text-sm text-zinc-400">
            Ainda não há pedidos registrados para calcular o ranking de vendas.
          </p>
        ) : (
          <div className="divide-y divide-zinc-800">
            {stats.topProducts.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between py-3 text-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-[#f5821f]">
                    {idx + 1}
                  </span>
                  <span className="font-medium text-white">{item.name}</span>
                </div>
                <div className="flex items-center gap-6">
                  <span className="text-zinc-400">{item.qty} un.</span>
                  <span className="font-semibold text-white">{formatCurrency(item.total)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
