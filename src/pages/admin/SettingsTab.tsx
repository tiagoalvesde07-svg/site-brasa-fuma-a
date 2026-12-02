import { useState } from 'react';
import { Loader2, Save, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PAYMENT_LABELS } from '../../lib/format';
import { updateStoreSettings, uploadImageToStorage } from '../../services/api';
import type { PaymentMethod, StoreSettings } from '../../types/database';

export function SettingsTab() {
  const { settings, refreshStoreData } = useStore();
  const [form, setForm] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const togglePaymentMethod = (method: PaymentMethod) => {
    const exists = form.payment_methods.includes(method);
    const updated = exists
      ? form.payment_methods.filter((m) => m !== method)
      : [...form.payment_methods, method];
    setForm({ ...form, payment_methods: updated.length > 0 ? updated : [method] });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadImageToStorage(file, 'store-assets');
      setForm((prev) => ({ ...prev, logo_url: url }));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro no upload da logo.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await updateStoreSettings(form);
      await refreshStoreData();
      setFeedback('Configurações salvas e publicadas com sucesso!');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro ao salvar configurações.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Status da Loja */}
      <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-bold uppercase text-white">
            Disponibilidade de Pedidos
          </h3>
          <p className="text-xs text-zinc-400">
            Ative ou pause temporariamente o recebimento de novos pedidos pelo site.
          </p>
        </div>
        <label className="inline-flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.orders_enabled}
            onChange={(e) => setForm({ ...form, orders_enabled: e.target.checked })}
            className="h-5 w-5 accent-[#f5821f]"
          />
          <span className="text-sm font-bold text-white">
            {form.orders_enabled ? 'Pedidos Abertos' : 'Pedidos Pausados'}
          </span>
        </label>
      </div>

      {/* Identidade e Contato */}
      <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-6 space-y-4">
        <h3 className="font-display text-xl font-bold uppercase text-white">
          Identidade & WhatsApp
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Nome comercial</label>
            <input
              type="text"
              value={form.business_name}
              onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Subtítulo</label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">
              WhatsApp oficial (DDD + número)
            </label>
            <input
              type="text"
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              placeholder="Ex: 11999999999"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Logo (URL ou Upload)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.logo_url}
                onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-xs font-semibold text-white">
                {uploadingLogo ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Funcionamento, Taxas e Pagamento */}
      <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-6 space-y-4">
        <h3 className="font-display text-xl font-bold uppercase text-white">
          Funcionamento, Entrega e Pagamento
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Dias de funcionamento</label>
            <input
              type="text"
              value={form.operating_days}
              onChange={(e) => setForm({ ...form, operating_days: e.target.value })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Horário de funcionamento</label>
            <input
              type="text"
              value={form.opening_hours}
              onChange={(e) => setForm({ ...form, opening_hours: e.target.value })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Taxa de entrega (R$)</label>
            <input
              type="number"
              step="0.01"
              value={form.delivery_fee}
              onChange={(e) => setForm({ ...form, delivery_fee: Number(e.target.value) || 0 })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Pedido mínimo (R$)</label>
            <input
              type="number"
              step="0.01"
              value={form.min_order_value}
              onChange={(e) => setForm({ ...form, min_order_value: Number(e.target.value) || 0 })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <label className="text-xs font-semibold text-zinc-300">Formas de pagamento aceitas</label>
          <div className="flex flex-wrap gap-3">
            {(['pix', 'cash', 'card'] as PaymentMethod[]).map((method) => (
              <label
                key={method}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2 text-xs text-zinc-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={form.payment_methods.includes(method)}
                  onChange={() => togglePaymentMethod(method)}
                  className="accent-[#f5821f]"
                />
                {PAYMENT_LABELS[method]}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Endereço e Institucional */}
      <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-6 space-y-4">
        <h3 className="font-display text-xl font-bold uppercase text-white">
          Endereço, Avisos & Institucional
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={form.address_street}
            onChange={(e) => setForm({ ...form, address_street: e.target.value })}
            placeholder="Rua / Avenida"
            className="sm:col-span-2 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            value={form.address_number}
            onChange={(e) => setForm({ ...form, address_number: e.target.value })}
            placeholder="Número"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            value={form.address_neighborhood}
            onChange={(e) => setForm({ ...form, address_neighborhood: e.target.value })}
            placeholder="Bairro"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            value={form.address_city}
            onChange={(e) => setForm({ ...form, address_city: e.target.value })}
            placeholder="Cidade"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            value={form.address_state}
            onChange={(e) => setForm({ ...form, address_state: e.target.value })}
            placeholder="UF"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-zinc-300">
            Aviso aos clientes (exibido no topo do site)
          </label>
          <input
            type="text"
            value={form.customer_notice}
            onChange={(e) => setForm({ ...form, customer_notice: e.target.value })}
            placeholder="Ex: Hoje atendimento até 23h30!"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-zinc-300">Texto institucional (Sobre nós)</label>
          <textarea
            rows={3}
            value={form.institutional_about}
            onChange={(e) => setForm({ ...form, institutional_about: e.target.value })}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-orange-500/40 bg-orange-950/30 px-4 py-3 text-sm text-orange-200">
          {feedback}
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#f5821f] to-[#ea580c] px-6 py-3.5 text-sm font-bold text-black shadow-lg"
      >
        <Save className="h-4 w-4" />
        {saving ? 'Salvando...' : 'Salvar Todas as Configurações'}
      </button>
    </form>
  );
}
