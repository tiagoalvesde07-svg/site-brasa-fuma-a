-- ============================================================================
-- BRASA E FUMAÇA BURGUER — Dados Iniciais Configuráveis (Seed)
-- Nota: Todos os itens abaixo são exemplos provisórios editáveis no painel
-- administrativo. Nenhuma informação comercial real (endereço, WhatsApp,
-- preços definitivos) foi inventada.
-- ============================================================================

INSERT INTO public.store_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- Categorias iniciais
INSERT INTO public.categories (id, name, slug, description, sort_order, active) VALUES
  ('11111111-1111-1111-1111-111111111101', 'Hambúrgueres Artesanais', 'hamburgueres-artesanais', 'Blends preparados na brasa com defumação natural.', 1, true),
  ('11111111-1111-1111-1111-111111111102', 'Combos', 'combos', 'Combinações completas com burger, acompanhamento e bebida.', 2, true),
  ('11111111-1111-1111-1111-111111111103', 'Porções', 'porcoes', 'Porções generosas para compartilhar.', 3, true),
  ('11111111-1111-1111-1111-111111111104', 'Acompanhamentos', 'acompanhamentos', 'Batatas rústicas, molhos autorais e extras.', 4, true),
  ('11111111-1111-1111-1111-111111111105', 'Bebidas', 'bebidas', 'Refrigerantes, sucos e bebidas geladas.', 5, true),
  ('11111111-1111-1111-1111-111111111106', 'Sobremesas', 'sobremesas', 'Doces artesanais para finalizar.', 6, true)
ON CONFLICT (slug) DO NOTHING;

-- Produtos iniciais configuráveis (preços e descrições provisórios para personalização no painel)
INSERT INTO public.products (
  id, category_id, name, slug, description, ingredients, price, promo_price,
  image_url, is_available, is_featured, is_best_seller, is_house_favorite, is_new, is_promo, is_combo, sort_order
) VALUES
  (
    '22222222-2222-2222-2222-222222222201',
    '11111111-1111-1111-1111-111111111101',
    'Brasa Duplo Defumado (Exemplo)',
    'brasa-duplo-defumado',
    'Dois blends artesanais grelhados na brasa, cheddar maturado derretido, bacon crocante e cebola caramelizada no pão brioche tostado.',
    'Pão brioche, 2x burger 160g na brasa, cheddar, bacon defumado, cebola caramelizada, molho da casa',
    38.90,
    NULL,
    '/images/hero-burger.jpg',
    true, true, true, true, false, false, false, 1
  ),
  (
    '22222222-2222-2222-2222-222222222202',
    '11111111-1111-1111-1111-111111111101',
    'Clássico da Brasa (Exemplo)',
    'classico-da-brasa',
    'Burger artesanal 160g na brasa com queijo cheddar, alface americana crocante, tomate fresco e maionese defumada.',
    'Pão brioche, burger 160g na brasa, cheddar, alface, tomate, maionese defumada',
    29.90,
    25.90,
    '/images/burger-classic.jpg',
    true, true, true, false, false, true, false, 2
  ),
  (
    '22222222-2222-2222-2222-222222222203',
    '11111111-1111-1111-1111-111111111102',
    'Combo Brasa Completa (Exemplo)',
    'combo-brasa-completa',
    'Burger artesanal na brasa acompanhado de batatas rústicas crocantes e molho especial da casa.',
    '1x Burger artesanal na brasa, 1x Batata rústica média, 1x Molho defumado',
    49.90,
    44.90,
    '/images/combo-brasa.jpg',
    true, true, false, true, true, true, true, 3
  ),
  (
    '22222222-2222-2222-2222-222222222204',
    '11111111-1111-1111-1111-111111111103',
    'Batata Rústica com Cheddar e Bacon (Exemplo)',
    'batata-rustica-cheddar-bacon',
    'Porção generosa de batatas rústicas crocantes cobertas com creme de cheddar e cubos de bacon defumado.',
    'Batata rústica, creme de cheddar, bacon defumado crocante',
    28.00,
    NULL,
    '/images/fries-brasa.jpg',
    true, false, true, false, false, false, false, 4
  )
ON CONFLICT (slug) DO NOTHING;

-- Opções de personalização de exemplo para o primeiro burger
INSERT INTO public.product_options (product_id, group_name, option_type, name, price_delta, is_required, max_select, sort_order)
VALUES
  ('22222222-2222-2222-2222-222222222201', 'Ponto da Carne', 'variation', 'Ao ponto', 0.00, true, 1, 1),
  ('22222222-2222-2222-2222-222222222201', 'Ponto da Carne', 'variation', 'Bem passado', 0.00, true, 1, 2),
  ('22222222-2222-2222-2222-222222222201', 'Adicionais Extras', 'addon', 'Bacon extra crocante', 6.00, false, 4, 1),
  ('22222222-2222-2222-2222-222222222201', 'Adicionais Extras', 'addon', 'Burger extra 160g', 12.00, false, 4, 2),
  ('22222222-2222-2222-2222-222222222201', 'Adicionais Extras', 'addon', 'Cheddar cremoso extra', 5.00, false, 4, 3),
  ('22222222-2222-2222-2222-222222222201', 'Remover Ingredientes', 'removable', 'Sem cebola caramelizada', 0.00, false, 4, 1),
  ('22222222-2222-2222-2222-222222222201', 'Remover Ingredientes', 'removable', 'Sem molho da casa', 0.00, false, 4, 2);
