import { useMemo, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { formatCurrency } from '../lib/format';
import type { Product, ProductOption, SelectedCustomization } from '../types/database';

interface ProductModalProps {
  product: Product | null;
  initialQuantity?: number;
  initialCustomizations?: SelectedCustomization[];
  initialNotes?: string;
  submitLabel?: string;
  onClose: () => void;
  onConfirm: (params: {
    product: Product;
    quantity: number;
    customizations: SelectedCustomization[];
    notes: string;
  }) => void;
}

function getInitialCustomizations(
  product: Product,
  initialCustomizations: SelectedCustomization[]
): SelectedCustomization[] {
  if (initialCustomizations.length > 0) return initialCustomizations;
  const defaults: SelectedCustomization[] = [];
  const seenRequiredGroups = new Set<string>();
  (product.options ?? []).forEach((opt) => {
    if (opt.is_required && !seenRequiredGroups.has(opt.group_name)) {
      seenRequiredGroups.add(opt.group_name);
      defaults.push({
        optionId: opt.id,
        groupName: opt.group_name,
        optionType: opt.option_type,
        name: opt.name,
        priceDelta: opt.price_delta,
      });
    }
  });
  return defaults;
}

export function ProductModal({
  product,
  initialQuantity = 1,
  initialCustomizations = [],
  initialNotes = '',
  submitLabel = 'Adicionar ao pedido',
  onClose,
  onConfirm,
}: ProductModalProps) {
  if (!product) return null;

  return (
    <ProductModalContent
      key={product.id}
      product={product}
      initialQuantity={initialQuantity}
      initialCustomizations={initialCustomizations}
      initialNotes={initialNotes}
      submitLabel={submitLabel}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}

function ProductModalContent({
  product,
  initialQuantity,
  initialCustomizations,
  initialNotes,
  submitLabel,
  onClose,
  onConfirm,
}: Omit<ProductModalProps, 'product'> & {
  product: Product;
  initialQuantity: number;
  initialCustomizations: SelectedCustomization[];
  initialNotes: string;
  submitLabel: string;
}) {
  const [quantity, setQuantity] = useState(initialQuantity);
  const [selectedOptions, setSelectedOptions] = useState<SelectedCustomization[]>(() =>
    getInitialCustomizations(product, initialCustomizations)
  );
  const [notes, setNotes] = useState(initialNotes);
  const [validationError, setValidationError] = useState<string | null>(null);

  const groupedOptions = useMemo(() => {
    if (!product.options?.length) return [];
    const map = new Map<string, ProductOption[]>();
    product.options.forEach((opt) => {
      const list = map.get(opt.group_name) ?? [];
      list.push(opt);
      map.set(opt.group_name, list);
    });
    return Array.from(map.entries()).map(([groupName, options]) => ({
      groupName,
      options,
      isRequired: options.some((o) => o.is_required),
      maxSelect: Math.max(...options.map((o) => o.max_select || 1)),
    }));
  }, [product]);

  const basePrice =
    product.promo_price != null && product.promo_price > 0 && product.promo_price < product.price
      ? product.promo_price
      : product.price;
  const extrasTotal = selectedOptions.reduce((sum, opt) => sum + opt.priceDelta, 0);
  const unitPrice = Math.max(0, basePrice + extrasTotal);
  const totalPrice = unitPrice * quantity;

  const toggleOption = (opt: ProductOption, maxSelect: number) => {
    setValidationError(null);
    setSelectedOptions((prev) => {
      const exists = prev.some((s) => s.optionId === opt.id);
      if (exists) {
        return prev.filter((s) => s.optionId !== opt.id);
      }

      const item: SelectedCustomization = {
        optionId: opt.id,
        groupName: opt.group_name,
        optionType: opt.option_type,
        name: opt.name,
        priceDelta: opt.price_delta,
      };

      if (maxSelect === 1) {
        const withoutGroup = prev.filter((s) => s.groupName !== opt.group_name);
        return [...withoutGroup, item];
      }

      const currentInGroup = prev.filter((s) => s.groupName === opt.group_name);
      if (currentInGroup.length >= maxSelect) {
        return prev;
      }

      return [...prev, item];
    });
  };

  const handleConfirm = () => {
    for (const group of groupedOptions) {
      if (group.isRequired) {
        const count = selectedOptions.filter((s) => s.groupName === group.groupName).length;
        if (count === 0) {
          setValidationError(`Selecione uma opção obrigatória em "${group.groupName}".`);
          return;
        }
      }
    }

    onConfirm({
      product,
      quantity,
      customizations: selectedOptions,
      notes,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border border-zinc-800 bg-[#121215] shadow-2xl">
        {/* Botão fechar */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes do produto"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-zinc-200 border border-zinc-700 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {product.image_url && (
            <div className="relative h-56 sm:h-64 w-full bg-zinc-950">
              <img
                src={product.image_url}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121215] via-transparent to-black/30" />
            </div>
          )}

          <div className="p-6 space-y-6">
            <div className="space-y-2">
              <h2 id="product-modal-title" className="font-display text-2xl sm:text-3xl font-bold text-white">
                {product.name}
              </h2>
              {product.description && (
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                  {product.description}
                </p>
              )}
              {product.ingredients && (
                <p className="text-xs sm:text-sm text-zinc-400">
                  <strong className="text-zinc-300">Ingredientes:</strong> {product.ingredients}
                </p>
              )}
              <div className="pt-1 text-lg font-bold text-[#f5821f]">
                {formatCurrency(basePrice)}
              </div>
            </div>

            {/* Grupos de personalização */}
            {groupedOptions.map((group) => (
              <div key={group.groupName} className="space-y-3 border-t border-zinc-800 pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                      {group.groupName}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      {group.maxSelect === 1
                        ? 'Escolha 1 opção'
                        : `Escolha até ${group.maxSelect} opções`}
                    </p>
                  </div>
                  {group.isRequired && (
                    <span className="rounded-md bg-orange-500/20 px-2 py-0.5 text-[11px] font-semibold text-[#f5821f]">
                      Obrigatório
                    </span>
                  )}
                </div>

                <div className="grid gap-2">
                  {group.options.map((opt) => {
                    const isSelected = selectedOptions.some((s) => s.optionId === opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleOption(opt, group.maxSelect)}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                          isSelected
                            ? 'border-[#f5821f] bg-orange-500/10 text-white'
                            : 'border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                              isSelected
                                ? 'border-[#f5821f] bg-[#f5821f] text-black'
                                : 'border-zinc-600'
                            }`}
                          >
                            {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </span>
                          <span className="text-sm font-medium">{opt.name}</span>
                        </div>
                        {opt.price_delta > 0 && (
                          <span className="text-sm font-semibold text-[#f5821f]">
                            +{formatCurrency(opt.price_delta)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Observações */}
            <div className="space-y-2 border-t border-zinc-800 pt-5">
              <label htmlFor="item-notes" className="block text-sm font-semibold text-zinc-200">
                Observações especiais
              </label>
              <textarea
                id="item-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: cortar ao meio, ponto da carne, molho à parte..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#f5821f] focus:outline-none"
              />
            </div>

            {validationError && (
              <p className="rounded-lg bg-red-950/60 border border-red-500/40 px-3 py-2 text-sm text-red-200">
                {validationError}
              </p>
            )}
          </div>
        </div>

        {/* Footer fixo com quantidade e preço total */}
        <div className="border-t border-zinc-800 bg-[#0d0d10] px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Diminuir quantidade"
              className="p-2.5 text-zinc-300 hover:text-white"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-bold text-white">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Aumentar quantidade"
              className="p-2.5 text-zinc-300 hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 rounded-xl bg-gradient-to-r from-[#f5821f] to-[#ea580c] px-5 py-3 text-sm sm:text-base font-bold text-black shadow-lg shadow-orange-600/20 transition hover:brightness-110"
          >
            {submitLabel} • {formatCurrency(totalPrice)}
          </button>
        </div>
      </div>
    </div>
  );
}
