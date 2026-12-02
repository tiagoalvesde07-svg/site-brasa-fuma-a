import { useState } from 'react';
import {
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, slugify } from '../../lib/format';
import {
  deleteCategory,
  deleteProduct,
  replaceProductOptions,
  uploadImageToStorage,
  upsertCategory,
  upsertProduct,
} from '../../services/api';
import type { OptionType, Product, ProductOption } from '../../types/database';

type DraftOption = Omit<ProductOption, 'id' | 'product_id'>;

export function MenuAdminTab() {
  const { categories, products, refreshStoreData } = useStore();

  // Estado de Categoria
  const [catName, setCatName] = useState('');
  const [catSaving, setCatSaving] = useState(false);

  // Estado de Produto (criar/editar)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [price, setPrice] = useState('');
  const [promoPrice, setPromoPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isHouseFavorite, setIsHouseFavorite] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [isPromo, setIsPromo] = useState(false);
  const [isCombo, setIsCombo] = useState(false);
  const [options, setOptions] = useState<DraftOption[]>([]);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const openNewProduct = () => {
    setEditingId(null);
    setName('');
    setCategoryId(categories[0]?.id ?? '');
    setDescription('');
    setIngredients('');
    setPrice('');
    setPromoPrice('');
    setImageUrl('');
    setSortOrder('0');
    setIsAvailable(true);
    setIsFeatured(false);
    setIsBestSeller(false);
    setIsHouseFavorite(false);
    setIsNew(false);
    setIsPromo(false);
    setIsCombo(false);
    setOptions([]);
    setFeedback(null);
    setFormOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setCategoryId(p.category_id ?? '');
    setDescription(p.description);
    setIngredients(p.ingredients);
    setPrice(String(p.price));
    setPromoPrice(p.promo_price != null ? String(p.promo_price) : '');
    setImageUrl(p.image_url);
    setSortOrder(String(p.sort_order));
    setIsAvailable(p.is_available);
    setIsFeatured(p.is_featured);
    setIsBestSeller(p.is_best_seller);
    setIsHouseFavorite(p.is_house_favorite);
    setIsNew(p.is_new);
    setIsPromo(p.is_promo);
    setIsCombo(p.is_combo);
    setOptions(
      (p.options ?? []).map((o) => ({
        group_name: o.group_name,
        option_type: o.option_type,
        name: o.name,
        price_delta: o.price_delta,
        is_required: o.is_required,
        max_select: o.max_select,
        sort_order: o.sort_order,
        active: o.active,
      }))
    );
    setFeedback(null);
    setFormOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToStorage(file, 'product-images');
      setImageUrl(url);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro no upload da imagem.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const slugBase = slugify(name);
      const saved = await upsertProduct({
        id: editingId ?? undefined,
        category_id: categoryId || null,
        name: name.trim(),
        slug: editingId ? slugBase : `${slugBase}-${Date.now().toString(36).slice(-4)}`,
        description: description.trim(),
        ingredients: ingredients.trim(),
        price: Number(price.replace(',', '.')) || 0,
        promo_price: promoPrice.trim() ? Number(promoPrice.replace(',', '.')) : null,
        image_url: imageUrl.trim(),
        is_available: isAvailable,
        is_featured: isFeatured,
        is_best_seller: isBestSeller,
        is_house_favorite: isHouseFavorite,
        is_new: isNew,
        is_promo: isPromo,
        is_combo: isCombo,
        sort_order: Number(sortOrder) || 0,
      });

      await replaceProductOptions(saved.id, options);
      await refreshStoreData();
      setFormOpen(false);
      setFeedback('Produto publicado com sucesso no cardápio!');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erro ao salvar produto.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setCatSaving(true);
    try {
      await upsertCategory({
        name: catName.trim(),
        slug: slugify(catName.trim()),
        sort_order: categories.length + 1,
        active: true,
      });
      setCatName('');
      await refreshStoreData();
    } finally {
      setCatSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Categorias */}
      <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 space-y-4">
        <h3 className="font-display text-xl font-bold uppercase text-white">
          Categorias do Cardápio
        </h3>
        <form onSubmit={handleCreateCategory} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Nova categoria (ex: Smash Burgers)"
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            disabled={catSaving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-[#f5821f] hover:text-black transition"
          >
            <Plus className="h-4 w-4" /> Adicionar Categoria
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-3.5 py-1.5 text-xs text-zinc-200"
            >
              <span>{cat.name}</span>
              <button
                type="button"
                onClick={async () => {
                  await deleteCategory(cat.id);
                  await refreshStoreData();
                }}
                aria-label={`Excluir ${cat.name}`}
                className="text-zinc-500 hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Header Produtos */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl font-bold uppercase text-white">
            Produtos & Destaques da Brasa ({products.length})
          </h3>
          <p className="text-xs text-zinc-400">
            Ao salvar, as alterações são publicadas automaticamente no cardápio público.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewProduct}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f5821f] to-[#ea580c] px-5 py-2.5 text-sm font-bold text-black shadow-lg"
        >
          <Plus className="h-4 w-4" /> Novo Produto
        </button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-orange-500/40 bg-orange-950/30 px-4 py-3 text-sm text-orange-200">
          {feedback}
        </div>
      )}

      {/* Formulário de Produto */}
      {formOpen && (
        <form
          onSubmit={handleSaveProduct}
          className="rounded-2xl border border-orange-500/40 bg-[#151519] p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h4 className="font-display text-xl font-bold uppercase text-white">
              {editingId ? 'Editar Produto' : 'Cadastrar Produto'}
            </h4>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-xs text-zinc-400 hover:text-white"
            >
              Cancelar
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Nome do produto *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Categoria</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
              >
                <option value="">Sem categoria</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Preço (R$) *</label>
              <input
                type="text"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="34.90"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">
                Preço promocional (opcional)
              </label>
              <input
                type="text"
                value={promoPrice}
                onChange={(e) => setPromoPrice(e.target.value)}
                placeholder="29.90"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Descrição</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Ingredientes</label>
            <input
              type="text"
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          {/* Fotografia + Upload */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">
                Fotografia (URL ou Upload)
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/hero-burger.jpg ou URL do Storage"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:border-[#f5821f]">
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              {uploading ? 'Enviando...' : 'Enviar Foto'}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          {/* Destaques da Brasa & Flags */}
          <div className="space-y-2 border-t border-zinc-800 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#f5821f]">
              Destaques da Brasa & Visibilidade
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              {[
                { label: 'Disponível', checked: isAvailable, set: setIsAvailable },
                { label: 'Produto em destaque', checked: isFeatured, set: setIsFeatured },
                { label: 'Mais vendido', checked: isBestSeller, set: setIsBestSeller },
                { label: 'Queridinho da casa', checked: isHouseFavorite, set: setIsHouseFavorite },
                { label: 'Lançamento / Novidade', checked: isNew, set: setIsNew },
                { label: 'Oferta / Promoção', checked: isPromo, set: setIsPromo },
                { label: 'Combo especial', checked: isCombo, set: setIsCombo },
              ].map((flag) => (
                <label
                  key={flag.label}
                  className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={flag.checked}
                    onChange={(e) => flag.set(e.target.checked)}
                    className="accent-[#f5821f]"
                  />
                  <span className="text-zinc-200">{flag.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Adicionais / Opções */}
          <div className="space-y-3 border-t border-zinc-800 pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                Personalizações, Adicionais e Variações
              </p>
              <button
                type="button"
                onClick={() =>
                  setOptions((prev) => [
                    ...prev,
                    {
                      group_name: 'Adicionais Extras',
                      option_type: 'addon',
                      name: '',
                      price_delta: 0,
                      is_required: false,
                      max_select: 4,
                      sort_order: prev.length,
                      active: true,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700"
              >
                <Plus className="h-3.5 w-3.5" /> Adicionar Opção
              </button>
            </div>

            {options.map((opt, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-5 gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs"
              >
                <input
                  type="text"
                  value={opt.group_name}
                  onChange={(e) =>
                    setOptions((prev) =>
                      prev.map((o, i) => (i === idx ? { ...o, group_name: e.target.value } : o))
                    )
                  }
                  placeholder="Grupo (ex: Adicionais)"
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-white"
                />
                <select
                  value={opt.option_type}
                  onChange={(e) =>
                    setOptions((prev) =>
                      prev.map((o, i) =>
                        i === idx ? { ...o, option_type: e.target.value as OptionType } : o
                      )
                    )
                  }
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-white"
                >
                  <option value="variation">Variação/Tamanho</option>
                  <option value="addon">Adicional Extra</option>
                  <option value="removable">Remover Ingrediente</option>
                  <option value="side">Acompanhamento</option>
                </select>
                <input
                  type="text"
                  value={opt.name}
                  onChange={(e) =>
                    setOptions((prev) =>
                      prev.map((o, i) => (i === idx ? { ...o, name: e.target.value } : o))
                    )
                  }
                  placeholder="Nome da opção"
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  step="0.01"
                  value={opt.price_delta}
                  onChange={(e) =>
                    setOptions((prev) =>
                      prev.map((o, i) =>
                        i === idx ? { ...o, price_delta: Number(e.target.value) || 0 } : o
                      )
                    )
                  }
                  placeholder="Valor extra"
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-white"
                />
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1 text-zinc-300">
                    <input
                      type="checkbox"
                      checked={opt.is_required}
                      onChange={(e) =>
                        setOptions((prev) =>
                          prev.map((o, i) =>
                            i === idx
                              ? { ...o, is_required: e.target.checked, max_select: e.target.checked ? 1 : 4 }
                              : o
                          )
                        )
                      }
                    />
                    Obrig.
                  </label>
                  <button
                    type="button"
                    onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#f5821f] px-6 py-3 text-sm font-bold text-black hover:bg-orange-400"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Publicando...' : 'Salvar e Publicar'}
          </button>
        </form>
      )}

      {/* Lista de Produtos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {products.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-[#121215] p-4"
          >
            <img
              src={p.image_url || '/logo-brasa.jpg'}
              alt={p.name}
              className="h-20 w-20 rounded-xl object-cover bg-zinc-950 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-white truncate">{p.name}</p>
              <p className="text-sm font-bold text-[#f5821f]">
                {formatCurrency(p.promo_price ?? p.price)}
              </p>
              <div className="mt-1 flex flex-wrap gap-1 text-[10px] font-semibold">
                {!p.is_available && (
                  <span className="rounded bg-red-950 text-red-300 px-1.5 py-0.5">Indisponível</span>
                )}
                {p.is_best_seller && (
                  <span className="rounded bg-orange-950 text-orange-300 px-1.5 py-0.5">
                    Mais vendido
                  </span>
                )}
                {p.is_featured && (
                  <span className="rounded bg-zinc-800 text-zinc-200 px-1.5 py-0.5">Destaque</span>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => openEditProduct(p)}
                aria-label={`Editar ${p.name}`}
                className="rounded-lg border border-zinc-700 p-2 text-zinc-300 hover:border-[#f5821f] hover:text-[#f5821f]"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await upsertProduct({ ...p, is_available: !p.is_available });
                  await refreshStoreData();
                }}
                aria-label="Alternar disponibilidade"
                className="rounded-lg border border-zinc-700 p-2 text-zinc-300 hover:text-white"
              >
                {p.is_available ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (confirm(`Excluir "${p.name}"?`)) {
                    await deleteProduct(p.id);
                    await refreshStoreData();
                  }
                }}
                aria-label={`Excluir ${p.name}`}
                className="rounded-lg border border-zinc-700 p-2 text-zinc-400 hover:border-red-500 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
