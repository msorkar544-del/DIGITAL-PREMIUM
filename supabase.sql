-- DIGITAL PREMIUM: Supabase SQL setup
-- Run this entire file in Supabase Dashboard > SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','admin'))
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  description text not null,
  price numeric(12,2) not null check (price >= 0),
  preview_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  items jsonb not null,
  total numeric(12,2) not null check (total >= 0),
  status text not null default 'pending' check (status in ('pending','paid','delivered','cancelled')),
  delivery_url text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists(select 1 from public.user_roles where user_id = auth.uid() and role = 'admin');
$$;

alter table public.user_roles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

drop policy if exists "read own role" on public.user_roles;
create policy "read own role" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin manages roles" on public.user_roles;
create policy "admin manages roles" on public.user_roles for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public reads active products" on public.products;
create policy "public reads active products" on public.products for select to anon, authenticated using (active = true or public.is_admin());
drop policy if exists "admin manages products" on public.products;
create policy "admin manages products" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "customers read own orders" on public.orders;
create policy "customers read own orders" on public.orders for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "admin updates orders" on public.orders;
create policy "admin updates orders" on public.orders for update to authenticated using (public.is_admin()) with check (public.is_admin());

create or replace function public.create_order(p_items jsonb)
returns uuid language plpgsql security definer set search_path = public
as $$
declare
  v_order_id uuid;
  v_total numeric(12,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_clean_items jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then raise exception 'অর্ডার করতে লগইন করুন'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'কার্ট খালি';
  end if;
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, least(20, (v_item->>'quantity')::integer));
    select * into v_product from public.products
      where id = (v_item->>'product_id')::uuid and active = true;
    if not found then raise exception 'একটি প্রোডাক্ট আর পাওয়া যাচ্ছে না'; end if;
    v_total := v_total + v_product.price * v_qty;
    v_clean_items := v_clean_items || jsonb_build_array(jsonb_build_object(
      'product_id', v_product.id, 'name', v_product.name,
      'unit_price', v_product.price, 'quantity', v_qty
    ));
  end loop;
  insert into public.orders(user_id,items,total) values(auth.uid(),v_clean_items,v_total)
  returning id into v_order_id;
  return v_order_id;
end;
$$;

revoke all on function public.create_order(jsonb) from public;
grant execute on function public.create_order(jsonb) to authenticated;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.orders to authenticated;
grant update on public.orders to authenticated;
grant select on public.user_roles to authenticated;
grant insert, update, delete on public.user_roles to authenticated;

-- After creating your own account through the website, run this separately:
-- Replace YOUR_ACCOUNT_EMAIL with the exact email used to sign up.
-- insert into public.user_roles(user_id, role)
-- select id, 'admin' from auth.users where email = 'YOUR_ACCOUNT_EMAIL'
-- on conflict (user_id) do update set role = 'admin';
