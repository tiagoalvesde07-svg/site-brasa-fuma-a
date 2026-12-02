# BRASA E FUMAÇA BURGUER — Plataforma de Pedidos, Cardápio Digital e Administração

Plataforma web completa e instalável como **PWA** desenvolvida com **React + Vite + TypeScript + Tailwind CSS + Supabase + Leaflet**, preparada para publicação no **Cloudflare Pages** via GitHub.

## Estrutura Principal

- **Site Público (`/`)**: Homepage cinematográfica, destaques da brasa, mais vendidos, combos, promoções, cardápio digital com busca e filtros, personalização completa de produtos, carrinho persistente, checkout com geolocalização (GPS + mapa interativo Leaflet), registro de pedidos no banco e envio organizado via WhatsApp.
- **Painel Administrativo (`/admin`)**: Autenticação via Supabase Auth + `admin_profiles`, Dashboard com indicadores reais, gerenciamento de pedidos em tempo real (Supabase Realtime), CRUD de categorias/produtos/adicionais/destaques, upload de imagens no Supabase Storage, cupons e configurações gerais do estabelecimento.
- **PWA (Android & iOS)**: Manifest configurado (`Brasa e Fumaça Burguer`), ícones dedicados em `public/icons/`, meta tags iOS e Service Worker registrado via `vite-plugin-pwa`.

## Como configurar o Banco de Dados (Supabase)

1. Crie um projeto no [Supabase](https://supabase.com/).
2. No **SQL Editor**, execute primeiro o arquivo `supabase/schema.sql` e depois `supabase/seed.sql`.
3. Em **Authentication → Users**, crie o usuário do proprietário (e-mail e senha).
4. Libere o usuário na tabela `public.admin_profiles` via SQL Editor:
   ```sql
   INSERT INTO public.admin_profiles (id, email, full_name, role, active)
   SELECT id, email, 'Proprietário', 'owner', true
   FROM auth.users
   WHERE email ILIKE 'email@doproprietario.com'
   ON CONFLICT (id) DO UPDATE SET active = true, role = 'owner';
   ```
5. Copie `.env.example` para `.env` e preencha:
   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-publica
   ```

## Desenvolvimento Local e Build

```bash
npm install
npm run dev
npm run build
```

## Publicação no Cloudflare Pages (via GitHub)

Os arquivos `public/_redirects` (fallback SPA `/* /index.html 200`) e `public/_headers` já estão configurados.

1. Suba o repositório para o GitHub.
2. No painel da **Cloudflare**, acesse **Workers & Pages → Create → Pages → Connect to Git**.
3. Selecione o repositório do projeto e configure:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Em **Environment variables** (Production e Preview), adicione:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Clique em **Save and Deploy**. Novas atualizações enviadas ao GitHub farão deploy automático.
