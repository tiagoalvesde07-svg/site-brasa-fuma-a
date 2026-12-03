import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { deleteCoupon, fetchCouponsAdmin, upsertCoupon } from '../../services/api';
import type { Coupon } from '../../types/database';

export function CouponsTab() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountValue, setDiscountValue] = useState('10');
  const [minOrderValue, setMinOrderValue] = useState('0');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const data = await fetchCouponsAdmin();
    setCoupons(data);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      const data = await fetchCouponsAdmin();
      if (active) setCoupons(data);
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSaving(true);
    try {
      await upsertCoupon({
        code,
        discount_type: discountType,
        discount_value: Number(discountValue) || 0,
        min_order_value: Number(minOrderValue) || 0,
        active: true,
      });
      setCode('');
      await load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 space-y-4"
      >
        <h3 className="font-display text-xl font-bold uppercase text-white">Novo Cupom</h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Código (ex: BRASA10)"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white uppercase"
          />
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          >
            <option value="percent">Porcentagem (%)</option>
            <option value="fixed">Valor fixo (R$)</option>
          </select>
          <input
            type="number"
            step="0.01"
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="Valor do desconto"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            type="number"
            step="0.01"
            value={minOrderValue}
            onChange={(e) => setMinOrderValue(e.target.value)}
            placeholder="Pedido mínimo (R$)"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#f5821f] px-4 py-2.5 text-xs font-bold text-black hover:bg-orange-400"
        >
          <Plus className="h-4 w-4" /> Criar Cupom
        </button>
      </form>

      <div className="rounded-2xl border border-zinc-800 bg-[#121215] divide-y divide-zinc-800">
        {coupons.length === 0 ? (
          <p className="p-6 text-sm text-zinc-400">Nenhum cupom cadastrado.</p>
        ) : (
          coupons.map((c) => (
            <div key={c.id} className="flex items-center justify-between p-4 text-sm">
              <div>
                <span className="font-bold text-[#f5821f]">{c.code}</span>
                <span className="ml-3 text-zinc-300">
                  {c.discount_type === 'percent'
                    ? `${c.discount_value}%`
                    : `R$ ${c.discount_value.toFixed(2)}`}
                </span>
                <span className="ml-3 text-xs text-zinc-500">Usos: {c.current_uses}</span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await deleteCoupon(c.id);
                  await load();
                }}
                className="text-zinc-500 hover:text-red-400"
                aria-label="Excluir cupom"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
