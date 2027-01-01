-- Jhola Ghar database setup (milestones 4 to 7, and reviews).
-- Paste this whole file into Supabase > SQL Editor and choose Run.
-- It is safe to run again. It never deletes your rows.
-- Money is stored in whole paisa (100 paisa = NPR 1).

begin;

-- Tables ---------------------------------------------------------------

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  description text not null default '',
  price_paisa integer not null check (price_paisa > 0),
  stock integer not null default 0 check (stock >= 0),
  image_path text not null default '',
  active boolean not null default true,
  category text not null check (category in ('school', 'work', 'party', 'casual')),
  material text not null default ''
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin'))
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  total_paisa integer not null check (total_paisa > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  pidx text unique,
  transaction_id text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id),
  product_name text not null,
  unit_price_paisa integer not null check (unit_price_paisa > 0),
  quantity integer not null check (quantity > 0)
);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_items_product_id_idx on public.order_items (product_id);

-- Row Level Security: with no matching policy, access is refused. --------

alter table public.products enable row level security;
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Start from no access, then allow only what each role needs.
revoke all on public.products, public.profiles, public.orders, public.order_items
  from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update on public.products to authenticated;
grant select on public.profiles, public.orders, public.order_items to authenticated;
grant all on public.products, public.profiles, public.orders, public.order_items
  to service_role;

-- Helpers live in a private schema, so the browser cannot call them directly.
create schema if not exists private;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- Products: everyone reads active bags. Admins read and edit all of them.
-- There is no delete policy. Hide a bag by setting active to false.
drop policy if exists "Everyone reads active products" on public.products;
create policy "Everyone reads active products" on public.products
  for select to anon, authenticated using (active);

drop policy if exists "Admins read all products" on public.products;
create policy "Admins read all products" on public.products
  for select to authenticated using ((select private.is_admin()));

drop policy if exists "Admins add products" on public.products;
create policy "Admins add products" on public.products
  for insert to authenticated with check ((select private.is_admin()));

drop policy if exists "Admins update products" on public.products;
create policy "Admins update products" on public.products
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Profiles: read your own. Nobody can change a role from the browser.
drop policy if exists "Users read their own profile" on public.profiles;
create policy "Users read their own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

-- Orders: customers read their own. Only trusted server code writes them.
drop policy if exists "Customers read their own orders" on public.orders;
create policy "Customers read their own orders" on public.orders
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Customers read their own order items" on public.order_items;
create policy "Customers read their own order items" on public.order_items
  for select to authenticated using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = (select auth.uid())
    )
  );

-- Create a customer profile for each new sign-up. ------------------------

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Cover anyone who signed up before this file was run.
insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;

-- Product photos (milestone 6). Everyone can view them. Only admins can add them.
-- The bucket itself refuses other file types and anything over 2 MB. -------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins add product photos" on storage.objects;
create policy "Admins add product photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and (select private.is_admin()));

-- Payments (milestone 7). Only the server key can run these two functions. --

-- True when a paid order needed more stock than was left. The owner checks it by hand.
alter table public.orders add column if not exists stock_conflict boolean not null default false;

-- Saves a pending order with the current names and prices, all together or not at all.
create or replace function public.create_order(
  p_user_id uuid, p_items jsonb, p_expected_total_paisa integer
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_ids uuid[];
  v_available integer;
  v_total bigint;
  v_order_id uuid;
begin
  select array_agg(distinct (item ->> 'product_id')::uuid) into v_ids
  from jsonb_array_elements(p_items) as item;

  -- Hold these rows so prices cannot change halfway through.
  perform 1 from public.products where id = any (v_ids) order by id for share;

  with wanted as (
    select (item ->> 'product_id')::uuid as product_id, sum((item ->> 'quantity')::integer) as quantity
    from jsonb_array_elements(p_items) as item
    group by 1
  )
  select count(*), sum(p.price_paisa * w.quantity) into v_available, v_total
  from wanted w
  join public.products p on p.id = w.product_id
  where p.active and w.quantity > 0 and p.stock >= w.quantity;

  if v_ids is null or v_available <> cardinality(v_ids) then
    return jsonb_build_object('result', 'unavailable');
  end if;
  if v_total <> p_expected_total_paisa then
    return jsonb_build_object('result', 'quote_changed');
  end if;

  insert into public.orders (user_id, total_paisa) values (p_user_id, v_total)
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, product_name, unit_price_paisa, quantity)
  select v_order_id, p.id, p.name, p.price_paisa, sum((item ->> 'quantity')::integer)
  from jsonb_array_elements(p_items) as item
  join public.products p on p.id = (item ->> 'product_id')::uuid
  group by p.id, p.name, p.price_paisa;

  return jsonb_build_object('result', 'created', 'order_id', v_order_id, 'total_paisa', v_total);
end;
$$;

-- Marks a pending order paid and takes the stock once. Safe to call again.
create or replace function public.confirm_payment(
  p_order_id uuid, p_pidx text, p_transaction_id text, p_amount_paisa integer
)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_order public.orders;
  v_conflict boolean;
begin
  -- A second call waits here, then sees that the order is already paid.
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order not found';
  end if;
  if v_order.status <> 'pending' then
    return v_order.status;
  end if;
  if v_order.pidx is distinct from p_pidx
    or v_order.total_paisa is distinct from p_amount_paisa
    or coalesce(p_transaction_id, '') = '' then
    raise exception 'Payment does not match the order';
  end if;

  -- Lock in ID order so two payments cannot block each other.
  perform 1 from public.products
  where id in (select product_id from public.order_items where order_id = p_order_id)
  order by id for update;

  select exists (
    select 1 from public.order_items i
    join public.products p on p.id = i.product_id
    where i.order_id = p_order_id and p.stock < i.quantity
  ) into v_conflict;

  update public.products p set stock = greatest(p.stock - i.quantity, 0)
  from public.order_items i
  where i.order_id = p_order_id and p.id = i.product_id;

  -- A transaction ID used by another order breaks the unique rule and undoes everything.
  update public.orders
  set status = 'paid', transaction_id = p_transaction_id, stock_conflict = v_conflict
  where id = p_order_id;
  return 'paid';
end;
$$;

revoke all on function public.create_order(uuid, jsonb, integer) from public, anon, authenticated;
revoke all on function public.confirm_payment(uuid, text, text, integer) from public, anon, authenticated;
grant execute on function public.create_order(uuid, jsonb, integer) to service_role;
grant execute on function public.confirm_payment(uuid, text, text, integer) to service_role;

-- Reviews (after milestone 7). One per customer and bag, from paid orders only. --

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (length(trim(comment)) between 1 and 1000),
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
-- user_id is left out on purpose, so the browser can never read or choose it.
grant select (id, product_id, rating, comment, created_at) on public.reviews to anon, authenticated;
grant insert (product_id, rating, comment) on public.reviews to authenticated;
grant all on public.reviews to service_role;

create or replace function private.has_bought(p_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.orders o
    join public.order_items i on i.order_id = o.id
    where o.user_id = (select auth.uid()) and o.status = 'paid' and i.product_id = p_product_id
  );
$$;
revoke all on function private.has_bought(uuid) from public;
grant execute on function private.has_bought(uuid) to authenticated;

-- Tells the page whether to show the review form. The insert rule below still decides.
create or replace function public.can_review(p_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_bought(p_product_id) and not exists (
    select 1 from public.reviews
    where product_id = p_product_id and user_id = (select auth.uid())
  );
$$;
revoke all on function public.can_review(uuid) from public, anon, authenticated;
grant execute on function public.can_review(uuid) to authenticated;

drop policy if exists "Everyone reads reviews of active products" on public.reviews;
create policy "Everyone reads reviews of active products" on public.reviews
  for select to anon, authenticated using (
    exists (select 1 from public.products where products.id = reviews.product_id and products.active)
  );

drop policy if exists "Buyers add one review" on public.reviews;
create policy "Buyers add one review" on public.reviews
  for insert to authenticated
  with check (user_id = (select auth.uid()) and private.has_bought(product_id));

-- Cash on delivery. Only the buyer and the shop owner can read delivery details. --

alter table public.orders
  add column if not exists payment_method text not null default 'khalti'
    check (payment_method in ('khalti', 'cod')),
  add column if not exists delivery_fee_paisa integer not null default 0
    check (delivery_fee_paisa >= 0),
  add column if not exists delivery_name text,
  add column if not exists delivery_phone text,
  add column if not exists delivery_area text,
  add column if not exists delivery_address text;

alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending', 'paid', 'failed', 'cancelled'));

-- Every cash order needs full delivery details inside the Valley.
alter table public.orders drop constraint if exists orders_cod_details_check;
alter table public.orders add constraint orders_cod_details_check check (
  payment_method <> 'cod' or coalesce(
    length(trim(delivery_name)) between 1 and 100
    and delivery_phone ~ '^9[78][0-9]{8}$'
    and delivery_area in ('Kathmandu', 'Lalitpur', 'Bhaktapur')
    and length(trim(delivery_address)) between 5 and 300,
    false
  )
);

drop policy if exists "Admins read all orders" on public.orders;
create policy "Admins read all orders" on public.orders
  for select to authenticated using ((select private.is_admin()));

drop policy if exists "Admins read all order items" on public.order_items;
create policy "Admins read all order items" on public.order_items
  for select to authenticated using ((select private.is_admin()));

-- Places a cash order for the signed-in buyer and takes the stock, all together or not at all.
-- The browser picks p_order_id, so sending the same order twice saves it only once.
create or replace function public.place_cod_order(
  p_order_id uuid, p_items jsonb, p_expected_total_paisa integer,
  p_name text, p_phone text, p_area text, p_address text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_delivery_fee_paisa constant integer := 10000; -- NPR 100
  c_max_open_orders constant integer := 3; -- Stops one account from reserving all the stock.
  v_user_id uuid := auth.uid();
  v_wanted integer;
  v_available integer;
  v_total bigint;
begin
  if v_user_id is null then
    return jsonb_build_object('result', 'signed_out');
  end if;
  if p_order_id is null or jsonb_typeof(p_items) is distinct from 'array'
    or jsonb_array_length(p_items) not between 1 and 50
    or exists (
      select 1 from jsonb_array_elements(p_items) as item
      where coalesce((item ->> 'quantity')::integer not between 1 and 1000, true)
        or item ->> 'product_id' is null
    ) then
    return jsonb_build_object('result', 'bad_request');
  end if;
  if coalesce(length(trim(p_name)) not between 1 and 100, true)
    or coalesce(p_phone !~ '^9[78][0-9]{8}$', true)
    or coalesce(p_area not in ('Kathmandu', 'Lalitpur', 'Bhaktapur'), true)
    or coalesce(length(trim(p_address)) not between 5 and 300, true) then
    return jsonb_build_object('result', 'bad_details');
  end if;

  -- One order at a time per buyer, so the checks below cannot be raced.
  perform 1 from public.profiles where id = v_user_id for update;
  if exists (select 1 from public.orders where id = p_order_id and user_id = v_user_id) then
    return jsonb_build_object('result', 'created', 'order_id', p_order_id);
  end if;
  if (
    select count(*) from public.orders
    where user_id = v_user_id and payment_method = 'cod' and status = 'pending'
  ) >= c_max_open_orders then
    return jsonb_build_object('result', 'too_many');
  end if;

  -- Lock in ID order so two orders cannot block each other.
  perform 1 from public.products
  where id in (select (item ->> 'product_id')::uuid from jsonb_array_elements(p_items) as item)
  order by id for update;

  with wanted as (
    select (item ->> 'product_id')::uuid as product_id, sum((item ->> 'quantity')::integer) as quantity
    from jsonb_array_elements(p_items) as item
    group by 1
  )
  select count(*), count(p.id), sum(p.price_paisa * w.quantity)
  into v_wanted, v_available, v_total
  from wanted w
  left join public.products p
    on p.id = w.product_id and p.active and p.stock >= w.quantity;

  if v_available <> v_wanted then
    return jsonb_build_object('result', 'unavailable');
  end if;
  v_total := v_total + c_delivery_fee_paisa;
  if v_total is distinct from p_expected_total_paisa then
    return jsonb_build_object('result', 'quote_changed');
  end if;

  insert into public.orders (
    id, user_id, total_paisa, payment_method, delivery_fee_paisa,
    delivery_name, delivery_phone, delivery_area, delivery_address
  ) values (
    p_order_id, v_user_id, v_total, 'cod', c_delivery_fee_paisa,
    trim(p_name), p_phone, p_area, trim(p_address)
  );

  insert into public.order_items (order_id, product_id, product_name, unit_price_paisa, quantity)
  select p_order_id, p.id, p.name, p.price_paisa, sum((item ->> 'quantity')::integer)
  from jsonb_array_elements(p_items) as item
  join public.products p on p.id = (item ->> 'product_id')::uuid
  group by p.id, p.name, p.price_paisa;

  update public.products p set stock = p.stock - i.quantity
  from public.order_items i
  where i.order_id = p_order_id and p.id = i.product_id;

  return jsonb_build_object('result', 'created', 'order_id', p_order_id);
end;
$$;

-- The owner marks a cash order paid, or cancels it and puts the bags back. Works once per order.
create or replace function public.close_cod_order(p_order_id uuid, p_status text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
begin
  if not private.is_admin() then
    raise exception 'Only the shop owner can do this' using errcode = '42501';
  end if;
  if p_status is null or p_status not in ('paid', 'cancelled') then
    raise exception 'Unknown status';
  end if;

  select * into v_order from public.orders
  where id = p_order_id and payment_method = 'cod' for update;
  if not found then
    raise exception 'Order not found';
  end if;
  if v_order.status <> 'pending' then
    return v_order.status;
  end if;

  if p_status = 'cancelled' then
    perform 1 from public.products
    where id in (select product_id from public.order_items where order_id = p_order_id)
    order by id for update;

    update public.products p set stock = p.stock + i.quantity
    from public.order_items i
    where i.order_id = p_order_id and p.id = i.product_id;
  end if;

  update public.orders set status = p_status where id = p_order_id;
  return p_status;
end;
$$;

revoke all on function public.place_cod_order(uuid, jsonb, integer, text, text, text, text) from public, anon, authenticated;
revoke all on function public.close_cod_order(uuid, text) from public, anon, authenticated;
grant execute on function public.place_cod_order(uuid, jsonb, integer, text, text, text, text) to authenticated;
grant execute on function public.close_cod_order(uuid, text) to authenticated;

-- Starter bags, added only when the table is empty. -----------------------
-- TODO - Replace the stock counts and pictures. Descriptions and materials suit the demo photos.

insert into public.products (name, description, price_paisa, stock, image_path, category, material)
select * from (values
  ('Casual fabric tote', 'A bright orange tote with a large flower print and a white scarf tied to the handle. Light and easy to carry on your shoulder for shopping, coffee or a day out.',
    85000, 10, '/images/products/casual-fabric-tote.svg', 'casual', 'Printed fabric'),
  ('Durable school backpack', 'A simple black backpack for school and college. It has a roomy main section for books, zip pockets at the front for small things and a pocket on each side.',
    145000, 3, '/images/products/durable-school-backpack.svg', 'school', 'Faux leather (PU)'),
  ('Work laptop bag', 'An orange messenger bag for work or college. The front flap covers your laptop and papers, and you can carry it by the top handle or the wide shoulder strap.',
    185000, 10, '/images/products/work-laptop-bag.svg', 'work', 'Woven fabric')
) as starter
where not exists (select 1 from public.products);

commit;

-- You should see five rows, each with rls_enabled = true.
select relname as table_name, relrowsecurity as rls_enabled
from pg_class
where relnamespace = 'public'::regnamespace
  and relname in ('products', 'profiles', 'orders', 'order_items', 'reviews')
order by relname;
