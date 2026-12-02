-- ============================================================================
-- BRASA E FUMAÇA BURGUER — Schema Completo do Banco de Dados (Supabase / PostgreSQL)
-- ============================================================================

-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. ADMINISTRADORES E PERFIS DE ACESSO
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'manager' CHECK (role IN ('owner', 'manager', 'staff')),
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Função auxiliar segura para verificar se o usuário logado é administrador ativo
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND active = true
  );
$$;

-- ============================================================================
-- 2. CONFIGURAÇÕES DO ESTABELECIMENTO (SINGLETON)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name TEXT NOT NULL DEFAULT 'BRASA E FUMAÇA',
  subtitle TEXT NOT NULL DEFAULT 'BURGUER',
  logo_url TEXT NOT NULL DEFAULT '/logo-brasa.jpg',
  whatsapp_number TEXT NOT NULL DEFAULT '',
  address_street TEXT NOT NULL DEFAULT '',
  address_number TEXT NOT NULL DEFAULT '',
  address_neighborhood TEXT NOT NULL DEFAULT '',
  address_city TEXT NOT NULL DEFAULT '',
  address_state TEXT NOT NULL DEFAULT '',
  address_zip TEXT NOT NULL DEFAULT '',
  opening_hours TEXT NOT NULL DEFAULT 'Horário configurável no painel administrativo',
  operating_days TEXT NOT NULL DEFAULT 'Dias de funcionamento configuráveis no painel',
  payment_methods JSONB NOT NULL DEFAULT '["pix", "cash", "card"]'::jsonb,
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  min_order_value NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  customer_notice TEXT DEFAULT '',
  social_links JSONB NOT NULL DEFAULT '{"instagram": "", "facebook": "", "ifood": ""}'::jsonb,
  institutional_about TEXT NOT NULL DEFAULT 'Conteúdo institucional provisório: apresente aqui a história, o preparo na brasa e a essência da sua hamburgueria pelo painel administrativo.',
  institutional_differentials JSONB NOT NULL DEFAULT '[
    {"title": "Fogo & Brasa Real", "description": "Hambúrgueres grelhados na brasa para um sabor defumado autêntico e suculência incomparável."},
    {"title": "Blend Artesanal", "description": "Carnes selecionadas e preparadas diariamente com padrão rigoroso de qualidade."},
    {"title": "Ingredientes Frescos", "description": "Pães artesanais tostados na hora, queijos maturados e molhos autorais da casa."},
    {"title": "Atendimento Ágil", "description": "Pedido simples pelo cardápio digital com confirmação rápida e acompanhamento claro."}
  ]'::jsonb,
  orders_enabled BOOLEAN NOT NULL DEFAULT true,
  coupons_enabled BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. CATEGORIAS DO CARDÁPIO
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 4. PRODUTOS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  ingredients TEXT NOT NULL DEFAULT '',
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  promo_price NUMERIC(10, 2) CHECK (promo_price IS NULL OR promo_price >= 0),
  image_url TEXT NOT NULL DEFAULT '',
  is_available BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_best_seller BOOLEAN NOT NULL DEFAULT false,
  is_house_favorite BOOLEAN NOT NULL DEFAULT false,
  is_new BOOLEAN NOT NULL DEFAULT false,
  is_promo BOOLEAN NOT NULL DEFAULT false,
  is_combo BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 5. GALERIA DE IMAGENS DOS PRODUTOS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 6. ADICIONAIS, VARIAÇÕES, REMOVÍVEIS E ACOMPANHAMENTOS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.product_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  group_name TEXT NOT NULL,
  option_type TEXT NOT NULL CHECK (option_type IN ('variation', 'addon', 'removable', 'side')),
  name TEXT NOT NULL,
  price_delta NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  is_required BOOLEAN NOT NULL DEFAULT false,
  max_select INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 7. CUPONS DE DESCONTO
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percent', 'fixed')),
  discount_value NUMERIC(10, 2) NOT NULL CHECK (discount_value > 0),
  min_order_value NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  max_uses INTEGER,
  current_uses INTEGER NOT NULL DEFAULT 0,
  valid_until TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 8. CLIENTES E ENDEREÇOS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  street TEXT NOT NULL,
  number TEXT NOT NULL,
  complement TEXT DEFAULT '',
  reference TEXT DEFAULT '',
  neighborhood TEXT DEFAULT '',
  city TEXT DEFAULT '',
  state TEXT DEFAULT '',
  zip_code TEXT DEFAULT '',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  formatted_address TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 9. ESTRUTURA PREPARADA PARA REGIÕES DE ENTREGA (EXPANSÃO FUTURA)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.delivery_regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  min_order_value NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  estimated_minutes INTEGER,
  active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 10. PEDIDOS E ITENS DOS PEDIDOS
-- ============================================================================
CREATE SEQUENCE IF NOT EXISTS public.order_number_seq START 1001;

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE DEFAULT ('BF-' || nextval('public.order_number_seq')::TEXT),
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_mode TEXT NOT NULL CHECK (delivery_mode IN ('delivery', 'pickup')),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('pix', 'cash', 'card')),
  change_for NUMERIC(10, 2),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'accepted', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled')
  ),
  subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (delivery_fee >= 0),
  discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (discount_amount >= 0),
  coupon_code TEXT,
  total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  address_id UUID REFERENCES public.addresses(id) ON DELETE SET NULL,
  delivery_address_text TEXT DEFAULT '',
  delivery_number TEXT DEFAULT '',
  delivery_complement TEXT DEFAULT '',
  delivery_reference TEXT DEFAULT '',
  delivery_lat DOUBLE PRECISION,
  delivery_lng DOUBLE PRECISION,
  customer_notes TEXT DEFAULT '',
  internal_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
  customizations JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_available ON public.products(is_available);
CREATE INDEX IF NOT EXISTS idx_product_options_product ON public.product_options(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_store_settings_updated_at ON public.store_settings;
CREATE TRIGGER trg_store_settings_updated_at
  BEFORE UPDATE ON public.store_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 11. FUNÇÃO SEGURA PARA CRIAÇÃO DE PEDIDOS PÚBLICOS (RPC)
-- ============================================================================
-- Garante registro do cliente, endereço, pedido e itens sem expor pedidos
-- de terceiros para usuários anônimos.
CREATE OR REPLACE FUNCTION public.create_public_order(
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_delivery_mode TEXT,
  p_payment_method TEXT,
  p_change_for NUMERIC DEFAULT NULL,
  p_subtotal NUMERIC DEFAULT 0,
  p_delivery_fee NUMERIC DEFAULT 0,
  p_discount_amount NUMERIC DEFAULT 0,
  p_coupon_code TEXT DEFAULT NULL,
  p_total NUMERIC DEFAULT 0,
  p_delivery_address_text TEXT DEFAULT '',
  p_delivery_number TEXT DEFAULT '',
  p_delivery_complement TEXT DEFAULT '',
  p_delivery_reference TEXT DEFAULT '',
  p_delivery_lat DOUBLE PRECISION DEFAULT NULL,
  p_delivery_lng DOUBLE PRECISION DEFAULT NULL,
  p_customer_notes TEXT DEFAULT '',
  p_items JSONB DEFAULT '[]'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_customer_id UUID;
  v_address_id UUID;
  v_order_id UUID;
  v_order_number TEXT;
  v_orders_enabled BOOLEAN;
  v_item JSONB;
BEGIN
  SELECT orders_enabled INTO v_orders_enabled FROM public.store_settings WHERE id = 1;
  IF v_orders_enabled IS FALSE THEN
    RAISE EXCEPTION 'Os pedidos estão temporariamente pausados pelo estabelecimento.';
  END IF;

  IF jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'O pedido precisa conter pelo menos um item.';
  END IF;

  -- Registra cliente
  INSERT INTO public.customers (name, phone)
  VALUES (trim(p_customer_name), trim(p_customer_phone))
  RETURNING id INTO v_customer_id;

  -- Registra endereço se entrega
  IF p_delivery_mode = 'delivery' THEN
    INSERT INTO public.addresses (
      customer_id, street, number, complement, reference,
      latitude, longitude, formatted_address
    )
    VALUES (
      v_customer_id,
      COALESCE(p_delivery_address_text, ''),
      COALESCE(p_delivery_number, ''),
      COALESCE(p_delivery_complement, ''),
      COALESCE(p_delivery_reference, ''),
      p_delivery_lat,
      p_delivery_lng,
      COALESCE(p_delivery_address_text, '')
    )
    RETURNING id INTO v_address_id;
  END IF;

  -- Atualiza uso de cupom se informado
  IF p_coupon_code IS NOT NULL AND trim(p_coupon_code) <> '' THEN
    UPDATE public.coupons
    SET current_uses = current_uses + 1
    WHERE upper(code) = upper(trim(p_coupon_code))
      AND active = true;
  END IF;

  -- Cria pedido
  INSERT INTO public.orders (
    customer_id, customer_name, customer_phone,
    delivery_mode, payment_method, change_for,
    subtotal, delivery_fee, discount_amount, coupon_code, total,
    address_id, delivery_address_text, delivery_number,
    delivery_complement, delivery_reference, delivery_lat, delivery_lng,
    customer_notes
  )
  VALUES (
    v_customer_id, trim(p_customer_name), trim(p_customer_phone),
    p_delivery_mode, p_payment_method, p_change_for,
    p_subtotal, p_delivery_fee, p_discount_amount, p_coupon_code, p_total,
    v_address_id, COALESCE(p_delivery_address_text, ''), COALESCE(p_delivery_number, ''),
    COALESCE(p_delivery_complement, ''), COALESCE(p_delivery_reference, ''),
    p_delivery_lat, p_delivery_lng, COALESCE(p_customer_notes, '')
  )
  RETURNING id, order_number INTO v_order_id, v_order_number;

  -- Insere itens do pedido
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    INSERT INTO public.order_items (
      order_id, product_id, product_name, quantity,
      unit_price, total_price, customizations, notes
    )
    VALUES (
      v_order_id,
      NULLIF(v_item->>'product_id', '')::UUID,
      v_item->>'product_name',
      (v_item->>'quantity')::INTEGER,
      (v_item->>'unit_price')::NUMERIC,
      (v_item->>'total_price')::NUMERIC,
      COALESCE(v_item->'customizations', '[]'::jsonb),
      COALESCE(v_item->>'notes', '')
    );
  END LOOP;

  RETURN jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number
  );
END;
$$;

-- ============================================================================
-- 12. ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Admin Profiles
CREATE POLICY "Users can view own admin profile"
  ON public.admin_profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Admins can view admin profiles"
  ON public.admin_profiles FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Owners can manage admin profiles"
  ON public.admin_profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Store Settings (leitura pública, edição admin)
CREATE POLICY "Public can read store settings"
  ON public.store_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can update store settings"
  ON public.store_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Categories (leitura pública de ativas, admin gerencia tudo)
CREATE POLICY "Public can read active categories"
  ON public.categories FOR SELECT
  USING (active = true OR public.is_admin());

CREATE POLICY "Admins can manage categories"
  ON public.categories FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Products
CREATE POLICY "Public can read products"
  ON public.products FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage products"
  ON public.products FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Product Images
CREATE POLICY "Public can read product images"
  ON public.product_images FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage product images"
  ON public.product_images FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Product Options
CREATE POLICY "Public can read active product options"
  ON public.product_options FOR SELECT
  USING (active = true OR public.is_admin());

CREATE POLICY "Admins can manage product options"
  ON public.product_options FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Coupons
CREATE POLICY "Public can validate active coupons"
  ON public.coupons FOR SELECT
  USING (active = true OR public.is_admin());

CREATE POLICY "Admins can manage coupons"
  ON public.coupons FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Delivery Regions
CREATE POLICY "Public can read delivery regions"
  ON public.delivery_regions FOR SELECT
  USING (active = true OR public.is_admin());

CREATE POLICY "Admins can manage delivery regions"
  ON public.delivery_regions FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Customers, Addresses, Orders e Order Items: somente admins leem/gerenciam
-- Criação pública passa pela função RPC SECURITY DEFINER create_public_order
CREATE POLICY "Admins can manage customers"
  ON public.customers FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can manage addresses"
  ON public.addresses FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can manage orders"
  ON public.orders FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can manage order items"
  ON public.order_items FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- 13. STORAGE BUCKETS E POLÍTICAS
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('store-assets', 'store-assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read product-images"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('product-images', 'store-assets'));

CREATE POLICY "Admins can upload images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('product-images', 'store-assets')
    AND public.is_admin()
  );

CREATE POLICY "Admins can update images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id IN ('product-images', 'store-assets')
    AND public.is_admin()
  );

CREATE POLICY "Admins can delete images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id IN ('product-images', 'store-assets')
    AND public.is_admin()
  );

-- ============================================================================
-- 14. PERMISSÕES DE ACESSO (GRANTS) + SUPABASE REALTIME
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.store_settings, public.categories, public.products, public.product_images, public.product_options, public.coupons, public.delivery_regions TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_public_order TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin TO anon, authenticated;

ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
ALTER PUBLICATION supabase_realtime ADD TABLE public.categories;
ALTER PUBLICATION supabase_realtime ADD TABLE public.store_settings;
