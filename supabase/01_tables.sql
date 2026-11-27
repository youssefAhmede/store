-- schema_v2.sql — نفّذه مرة واحدة في Supabase > SQL Editor
-- ⚠ يحذف جدول products القديم (بيانات تجريبية). store_settings يبقى كما هو.




alter table public.store_settings add column if not exists messenger_username text default '';

create table public.categories(
  id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null,
  parent_id uuid references public.categories(id) on delete set null,
  image_url text, sort_order int default 0, is_active boolean default true);

create table public.size_guides(  -- rows: [{"size":"S","chest":"90","length":"68"}]
  id uuid primary key default gen_random_uuid(), name text not null, rows jsonb not null default '[]');

create table public.products(
  id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null,
  description text, category_id uuid references public.categories(id) on delete set null,
  base_price numeric(12,2) not null check(base_price>=0),
  sale_price numeric(12,2) check(sale_price>=0),
  cost_price numeric(12,2) not null default 0,
  size_guide_id uuid references public.size_guides(id) on delete set null,
  is_active boolean default true, is_featured boolean default false, created_at timestamptz default now());

create table public.product_colors(
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null, hex text default '#cccccc', sort_order int default 0);

create table public.product_images(  -- color_id فارغ = صورة عامة للمنتج
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color_id uuid references public.product_colors(id) on delete cascade,
  url text not null, sort_order int default 0);

create table public.variants(  -- المخزون لكل (لون × مقاس)
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color_id uuid not null references public.product_colors(id) on delete cascade,
  size text not null, stock int not null default 0 check(stock>=0),
  price_override numeric(12,2), sku text, unique(color_id,size));

create table public.shipping_rates(
  id uuid primary key default gen_random_uuid(), governorate text not null,
  method text not null, fee numeric(10,2) not null, eta_days int default 3,
  is_active boolean default true, unique(governorate,method));

create table public.coupons(
  code text primary key, type text not null check(type in('percent','fixed')),
  value numeric(10,2) not null check(value>0), min_order numeric(12,2) default 0,
  max_uses int, used_count int default 0, expires_at timestamptz, is_active boolean default true);

create table public.offers(  -- مثال: اشتري قطعتين (min_qty=2) خصم 10%
  id uuid primary key default gen_random_uuid(), name text not null,
  product_id uuid references public.products(id) on delete cascade,
  category_id uuid references public.categories(id) on delete cascade,
  min_qty int not null default 2, discount_type text not null check(discount_type in('percent','fixed')),
  discount_value numeric(10,2) not null, starts_at timestamptz, ends_at timestamptz, is_active boolean default true);

create table public.banners(
  id uuid primary key default gen_random_uuid(), title text, subtitle text,
  image_url text not null, link text, sort_order int default 0, is_active boolean default true);

create table public.orders(
  id uuid primary key default gen_random_uuid(),
  order_no bigint generated always as identity,
  tracking_code text unique not null,
  customer_name text not null, phone text not null, governorate text not null,
  address text not null, notes text, shipping_method text not null,
  shipping_fee numeric(10,2) not null, subtotal numeric(12,2) not null,
  discount numeric(12,2) not null default 0, coupon_code text, total numeric(12,2) not null,
  payment text not null default 'cod',
  status text not null default 'new' check(status in('new','confirmed','shipped','delivered','cancelled')),
  cancelled_at timestamptz, created_at timestamptz default now());

create table public.order_items(
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid references public.variants(id) on delete set null,
  product_name text not null, color text, size text,
  unit_price numeric(12,2) not null, unit_cost numeric(12,2) not null default 0,
  qty int not null check(qty>0), image_url text);

create index on public.products(category_id);
create index on public.variants(product_id);
create index on public.product_images(product_id);
create index on public.orders(created_at desc);
create index on public.orders(phone);

-- ========== حساب الطلب (يُستخدم للعرض وللتنفيذ) ==========


-- ========== تنفيذ الطلب (معاملة واحدة + قفل المخزون) ==========


-- ========== تتبع وإلغاء (برقم التتبع + الهاتف) ==========




-- إرجاع المخزون تلقائيًا عند الإلغاء (من العميل أو الأدمن)

