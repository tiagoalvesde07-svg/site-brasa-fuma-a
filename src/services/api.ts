import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  PROVISIONAL_CATEGORIES,
  PROVISIONAL_PRODUCTS,
  PROVISIONAL_SETTINGS,
} from '../data/fallbackData';
import type {
  AdminProfile,
  CartItem,
  Category,
  Coupon,
  DeliveryMode,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductOption,
  StoreSettings,
} from '../types/database';

export async function fetchStoreData(): Promise<{
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  isProvisional: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      settings: PROVISIONAL_SETTINGS,
      categories: PROVISIONAL_CATEGORIES,
      products: PROVISIONAL_PRODUCTS,
      isProvisional: true,
    };
  }

  const [settingsRes, categoriesRes, productsRes, optionsRes] = await Promise.all([
    supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('products').select('*').order('sort_order', { ascending: true }),
    supabase.from('product_options').select('*').eq('active', true).order('sort_order', { ascending: true }),
  ]);

  if (settingsRes.error) throw settingsRes.error;
  if (categoriesRes.error) throw categoriesRes.error;
  if (productsRes.error) throw productsRes.error;
  if (optionsRes.error) throw optionsRes.error;

  const optionsByProduct = new Map<string, ProductOption[]>();
  (optionsRes.data ?? []).forEach((opt) => {
    const list = optionsByProduct.get(opt.product_id) ?? [];
    list.push({
      ...opt,
      price_delta: Number(opt.price_delta),
    });
    optionsByProduct.set(opt.product_id, list);
  });

  const products: Product[] = (productsRes.data ?? []).map((p) => ({
    ...p,
    price: Number(p.price),
    promo_price: p.promo_price != null ? Number(p.promo_price) : null,
    options: optionsByProduct.get(p.id) ?? [],
  }));

  const settings: StoreSettings = settingsRes.data
    ? {
        ...PROVISIONAL_SETTINGS,
        ...settingsRes.data,
        delivery_fee: Number(settingsRes.data.delivery_fee ?? 0),
        min_order_value: Number(settingsRes.data.min_order_value ?? 0),
      }
    : PROVISIONAL_SETTINGS;

  return {
    settings,
    categories: (categoriesRes.data ?? []) as Category[],
    products,
    isProvisional: false,
  };
}

export async function validateCouponCode(code: string, subtotal: number): Promise<Coupon> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Conecte o Supabase (.env) para validar cupons cadastrados no banco.');
  }

  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    throw new Error('Informe um código de cupom válido.');
  }

  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .ilike('code', normalized)
    .eq('active', true)
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    throw new Error('Cupom não encontrado ou inativo.');
  }

  if (data.valid_until && new Date(data.valid_until) < new Date()) {
    throw new Error('Este cupom já expirou.');
  }

  if (data.max_uses != null && data.current_uses >= data.max_uses) {
    throw new Error('Este cupom atingiu o limite máximo de utilizações.');
  }

  if (subtotal < Number(data.min_order_value)) {
    throw new Error(
      `Pedido mínimo de R$ ${Number(data.min_order_value).toFixed(2).replace('.', ',')} para este cupom.`
    );
  }

  return {
    ...data,
    discount_value: Number(data.discount_value),
    min_order_value: Number(data.min_order_value),
  } as Coupon;
}

export interface SubmitOrderPayload {
  customerName: string;
  customerPhone: string;
  deliveryMode: DeliveryMode;
  paymentMethod: PaymentMethod;
  changeFor: number | null;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  couponCode: string | null;
  total: number;
  deliveryAddressText: string;
  deliveryNumber: string;
  deliveryComplement: string;
  deliveryReference: string;
  deliveryLat: number | null;
  deliveryLng: number | null;
  customerNotes: string;
  items: CartItem[];
}

export async function submitPublicOrder(
  payload: SubmitOrderPayload
): Promise<{ id: string; order_number: string }> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'O banco de dados Supabase ainda não está configurado (.env). Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para registrar pedidos reais.'
    );
  }

  const rpcItems = payload.items.map((item) => ({
    product_id: item.product.id,
    product_name: item.product.name,
    quantity: item.quantity,
    unit_price: item.unitPrice,
    total_price: item.totalPrice,
    customizations: item.customizations,
    notes: item.notes,
  }));

  const { data, error } = await supabase.rpc('create_public_order', {
    p_customer_name: payload.customerName,
    p_customer_phone: payload.customerPhone,
    p_delivery_mode: payload.deliveryMode,
    p_payment_method: payload.paymentMethod,
    p_change_for: payload.changeFor,
    p_subtotal: payload.subtotal,
    p_delivery_fee: payload.deliveryFee,
    p_discount_amount: payload.discountAmount,
    p_coupon_code: payload.couponCode,
    p_total: payload.total,
    p_delivery_address_text: payload.deliveryAddressText,
    p_delivery_number: payload.deliveryNumber,
    p_delivery_complement: payload.deliveryComplement,
    p_delivery_reference: payload.deliveryReference,
    p_delivery_lat: payload.deliveryLat,
    p_delivery_lng: payload.deliveryLng,
    p_customer_notes: payload.customerNotes,
    p_items: rpcItems,
  });

  if (error) throw error;
  return data as { id: string; order_number: string };
}

// ============================================================================
// FUNÇÕES ADMINISTRATIVAS (PROTEGIDAS POR SUPABASE AUTH + RLS)
// ============================================================================

export async function signInAdmin(email: string, password: string) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Configure o Supabase (.env) antes de acessar o painel administrativo.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!data.user) throw new Error('Usuário não retornado pela autenticação.');

  const { data: profile, error: profileError } = await supabase
    .from('admin_profiles')
    .select('*')
    .eq('id', data.user.id)
    .eq('active', true)
    .maybeSingle();

  if (profileError) {
    await supabase.auth.signOut();
    throw new Error(`Erro ao verificar perfil admin: ${profileError.message}`);
  }

  if (!profile) {
    await supabase.auth.signOut();
    throw new Error(
      `Esta conta (${data.user.email} / UID: ${data.user.id}) não está ativa em admin_profiles.`
    );
  }
  return { session: data.session, profile: profile as AdminProfile };
}

export async function signOutAdmin() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getCurrentAdminProfile(): Promise<AdminProfile | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return null;

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    await supabase.auth.signOut();
    return null;
  }

  const { data, error } = await supabase
    .from('admin_profiles')
    .select('*')
    .eq('id', userData.user.id)
    .eq('active', true)
    .maybeSingle();

  if (error || !data) {
    await supabase.auth.signOut();
    return null;
  }
  return data as AdminProfile;
}

export async function fetchOrdersAdmin(): Promise<Order[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []).map((o) => ({
    ...o,
    subtotal: Number(o.subtotal),
    delivery_fee: Number(o.delivery_fee),
    discount_amount: Number(o.discount_amount),
    total: Number(o.total),
    change_for: o.change_for != null ? Number(o.change_for) : null,
  })) as Order[];
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  if (!supabase) throw new Error('Supabase não configurado.');
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
  if (error) throw error;
}

export async function updateOrderInternalNotes(orderId: string, internalNotes: string) {
  if (!supabase) throw new Error('Supabase não configurado.');
  const { error } = await supabase
    .from('orders')
    .update({ internal_notes: internalNotes })
    .eq('id', orderId);
  if (error) throw error;
}

export async function upsertCategory(category: Partial<Category> & { name: string; slug: string }) {
  if (!supabase) throw new Error('Supabase não configurado.');
  if (category.id) {
    const { data, error } = await supabase
      .from('categories')
      .update({
        name: category.name,
        slug: category.slug,
        description: category.description ?? '',
        sort_order: category.sort_order ?? 0,
        active: category.active ?? true,
      })
      .eq('id', category.id)
      .select()
      .single();
    if (error) throw error;
    return data as Category;
  }

  const { data, error } = await supabase
    .from('categories')
    .insert({
      name: category.name,
      slug: category.slug,
      description: category.description ?? '',
      sort_order: category.sort_order ?? 0,
      active: category.active ?? true,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Category;
}

export async function deleteCategory(id: string) {
  if (!supabase) throw new Error('Supabase não configurado.');
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}

export async function upsertProduct(
  product: Omit<Partial<Product>, 'options'> & { name: string; slug: string; price: number }
): Promise<Product> {
  if (!supabase) throw new Error('Supabase não configurado.');
  const payload = {
    category_id: product.category_id || null,
    name: product.name,
    slug: product.slug,
    description: product.description ?? '',
    ingredients: product.ingredients ?? '',
    price: product.price,
    promo_price: product.promo_price ?? null,
    image_url: product.image_url ?? '',
    is_available: product.is_available ?? true,
    is_featured: product.is_featured ?? false,
    is_best_seller: product.is_best_seller ?? false,
    is_house_favorite: product.is_house_favorite ?? false,
    is_new: product.is_new ?? false,
    is_promo: product.is_promo ?? false,
    is_combo: product.is_combo ?? false,
    sort_order: product.sort_order ?? 0,
  };

  if (product.id) {
    const { data, error } = await supabase
      .from('products')
      .update(payload)
      .eq('id', product.id)
      .select()
      .single();
    if (error) throw error;
    return data as Product;
  }

  const { data, error } = await supabase.from('products').insert(payload).select().single();
  if (error) throw error;
  return data as Product;
}

export async function replaceProductOptions(
  productId: string,
  options: Omit<ProductOption, 'id' | 'product_id'>[]
) {
  if (!supabase) throw new Error('Supabase não configurado.');
  const { error: delError } = await supabase
    .from('product_options')
    .delete()
    .eq('product_id', productId);
  if (delError) throw delError;

  if (options.length === 0) return;

  const { error: insError } = await supabase.from('product_options').insert(
    options.map((opt, idx) => ({
      product_id: productId,
      group_name: opt.group_name,
      option_type: opt.option_type,
      name: opt.name,
      price_delta: opt.price_delta,
      is_required: opt.is_required,
      max_select: opt.max_select,
      sort_order: opt.sort_order ?? idx,
      active: opt.active ?? true,
    }))
  );
  if (insError) throw insError;
}

export async function deleteProduct(id: string) {
  if (!supabase) throw new Error('Supabase não configurado.');
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadImageToStorage(
  file: File,
  bucket: 'product-images' | 'store-assets' = 'product-images'
): Promise<string> {
  if (!supabase) throw new Error('Supabase não configurado.');
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `uploads/${fileName}`;

  const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
}

export async function updateStoreSettings(settings: Partial<StoreSettings>) {
  if (!supabase) throw new Error('Supabase não configurado.');
  const { error } = await supabase
    .from('store_settings')
    .update({
      business_name: settings.business_name,
      subtitle: settings.subtitle,
      logo_url: settings.logo_url,
      whatsapp_number: settings.whatsapp_number,
      address_street: settings.address_street,
      address_number: settings.address_number,
      address_neighborhood: settings.address_neighborhood,
      address_city: settings.address_city,
      address_state: settings.address_state,
      address_zip: settings.address_zip,
      opening_hours: settings.opening_hours,
      operating_days: settings.operating_days,
      payment_methods: settings.payment_methods,
      delivery_fee: settings.delivery_fee,
      min_order_value: settings.min_order_value,
      customer_notice: settings.customer_notice,
      social_links: settings.social_links,
      institutional_about: settings.institutional_about,
      institutional_differentials: settings.institutional_differentials,
      orders_enabled: settings.orders_enabled,
      coupons_enabled: settings.coupons_enabled,
    })
    .eq('id', 1);
  if (error) throw error;
}

export async function fetchCouponsAdmin(): Promise<Coupon[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Coupon[];
}

export async function upsertCoupon(coupon: Partial<Coupon> & { code: string; discount_value: number }) {
  if (!supabase) throw new Error('Supabase não configurado.');
  const payload = {
    code: coupon.code.trim().toUpperCase(),
    description: coupon.description ?? '',
    discount_type: coupon.discount_type ?? 'percent',
    discount_value: coupon.discount_value,
    min_order_value: coupon.min_order_value ?? 0,
    max_uses: coupon.max_uses ?? null,
    valid_until: coupon.valid_until ?? null,
    active: coupon.active ?? true,
  };

  if (coupon.id) {
    const { error } = await supabase.from('coupons').update(payload).eq('id', coupon.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('coupons').insert(payload);
    if (error) throw error;
  }
}

export async function deleteCoupon(id: string) {
  if (!supabase) throw new Error('Supabase não configurado.');
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) throw error;
}
