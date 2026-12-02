export type AdminRole = 'owner' | 'manager' | 'staff';

export type PaymentMethod = 'pix' | 'cash' | 'card';

export type DeliveryMode = 'delivery' | 'pickup';

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export type OptionType = 'variation' | 'addon' | 'removable' | 'side';

export interface InstitutionalDifferential {
  title: string;
  description: string;
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  ifood?: string;
}

export interface StoreSettings {
  id: number;
  business_name: string;
  subtitle: string;
  logo_url: string;
  whatsapp_number: string;
  address_street: string;
  address_number: string;
  address_neighborhood: string;
  address_city: string;
  address_state: string;
  address_zip: string;
  opening_hours: string;
  operating_days: string;
  payment_methods: PaymentMethod[];
  delivery_fee: number;
  min_order_value: number;
  customer_notice: string;
  social_links: SocialLinks;
  institutional_about: string;
  institutional_differentials: InstitutionalDifferential[];
  orders_enabled: boolean;
  coupons_enabled: boolean;
  updated_at?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  active: boolean;
  created_at?: string;
}

export interface ProductOption {
  id: string;
  product_id: string;
  group_name: string;
  option_type: OptionType;
  name: string;
  price_delta: number;
  is_required: boolean;
  max_select: number;
  sort_order: number;
  active: boolean;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string;
  ingredients: string;
  price: number;
  promo_price: number | null;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  is_best_seller: boolean;
  is_house_favorite: boolean;
  is_new: boolean;
  is_promo: boolean;
  is_combo: boolean;
  sort_order: number;
  created_at?: string;
  options?: ProductOption[];
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_order_value: number;
  max_uses: number | null;
  current_uses: number;
  valid_until: string | null;
  active: boolean;
}

export interface SelectedCustomization {
  optionId: string;
  groupName: string;
  optionType: OptionType;
  name: string;
  priceDelta: number;
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  quantity: number;
  customizations: SelectedCustomization[];
  notes: string;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  customizations: SelectedCustomization[];
  notes: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_mode: DeliveryMode;
  payment_method: PaymentMethod;
  change_for: number | null;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  discount_amount: number;
  coupon_code: string | null;
  total: number;
  delivery_address_text: string;
  delivery_number: string;
  delivery_complement: string;
  delivery_reference: string;
  delivery_lat: number | null;
  delivery_lng: number | null;
  customer_notes: string;
  internal_notes: string;
  created_at: string;
  updated_at?: string;
  order_items?: OrderItem[];
}

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  active: boolean;
}
