begin;

alter table public.orders
  add column if not exists stock_reserved boolean not null default false;

do $$
begin
  if exists (
    select 1
    from public.orders
    where status not in ('Yeni', 'Hazırlanıyor', 'Kargoda', 'Tamamlandı', 'İptal Edildi')
       or payment_method <> 'eft'
       or payment_status not in ('Bekliyor', 'Onaylandı', 'Reddedildi')
  ) then
    raise exception 'Orders contain status or payment values outside the supported EFT workflow; review existing rows before applying constraints.';
  end if;

  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conrelid = 'public.orders'::regclass
      and conname = 'orders_status_allowed_check'
  ) then
    alter table public.orders
      add constraint orders_status_allowed_check
      check (status in ('Yeni', 'Hazırlanıyor', 'Kargoda', 'Tamamlandı', 'İptal Edildi')) not valid;
  end if;

  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conrelid = 'public.orders'::regclass
      and conname = 'orders_payment_method_allowed_check'
  ) then
    alter table public.orders
      add constraint orders_payment_method_allowed_check
      check (payment_method = 'eft') not valid;
  end if;

  if not exists (
    select 1 from pg_catalog.pg_constraint
    where conrelid = 'public.orders'::regclass
      and conname = 'orders_payment_status_allowed_check'
  ) then
    alter table public.orders
      add constraint orders_payment_status_allowed_check
      check (payment_status in ('Bekliyor', 'Onaylandı', 'Reddedildi')) not valid;
  end if;
end;
$$;

alter table public.orders validate constraint orders_status_allowed_check;
alter table public.orders validate constraint orders_payment_method_allowed_check;
alter table public.orders validate constraint orders_payment_status_allowed_check;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'::public.user_role
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop policy if exists "profiles update own" on public.profiles;
revoke insert, update, delete, truncate on public.profiles from public, anon, authenticated;

drop policy if exists "orders read own" on public.orders;
drop policy if exists "orders create own" on public.orders;
drop policy if exists "orders read own or admin" on public.orders;
drop policy if exists "orders update admin" on public.orders;

create policy "orders read own or admin"
on public.orders for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "orders update admin"
on public.orders for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "order items read own" on public.order_items;
drop policy if exists "order items read own or admin" on public.order_items;

create policy "order items read own or admin"
on public.order_items for select to authenticated
using (
  (select public.is_admin())
  or exists (
    select 1
    from public.orders
    where public.orders.id = order_items.order_id
      and public.orders.user_id = (select auth.uid())
  )
);

revoke insert, update, delete, truncate on public.orders from public, anon, authenticated;
grant select on public.orders to authenticated;
grant update (status, payment_status) on public.orders to authenticated;

revoke insert, update, delete, truncate on public.order_items from public, anon, authenticated;
grant select on public.order_items to authenticated;

create or replace function public.release_order_stock_reservation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item record;
begin
  if old.status = 'İptal Edildi'
     and (new.status is distinct from old.status or new.payment_status is distinct from old.payment_status) then
    raise exception using errcode = 'P0001', message = 'İptal edilmiş sipariş değiştirilemez.';
  end if;

  if old.payment_status = 'Reddedildi'
     and (new.status is distinct from old.status or new.payment_status is distinct from old.payment_status) then
    raise exception using errcode = 'P0001', message = 'Reddedilmiş EFT siparişi değiştirilemez.';
  end if;

  if old.payment_status = 'Onaylandı'
     and (new.payment_status is distinct from old.payment_status or new.status = 'İptal Edildi') then
    raise exception using errcode = 'P0001', message = 'Onaylanmış ödeme iptal edilemez; iade akışı mevcut değil.';
  end if;

  if new.payment_status = 'Onaylandı'
     and (old.status = 'İptal Edildi' or old.payment_status = 'Reddedildi' or new.status = 'İptal Edildi') then
    raise exception using errcode = 'P0001', message = 'İptal edilmiş veya reddedilmiş siparişin ödemesi onaylanamaz.';
  end if;

  if new.payment_status = 'Reddedildi' then
    new.status := 'İptal Edildi';
  elsif new.payment_status = 'Onaylandı' and new.status = 'Yeni' then
    new.status := 'Hazırlanıyor';
  end if;

  if new.status in ('Hazırlanıyor', 'Kargoda', 'Tamamlandı')
     and new.payment_status <> 'Onaylandı' then
    raise exception using errcode = 'P0001', message = 'EFT onaylanmadan sipariş hazırlığa veya kargoya alınamaz.';
  end if;

  if old.stock_reserved and (
    new.status = 'İptal Edildi'
    or new.payment_status in ('Onaylandı', 'Reddedildi')
  ) then
    if new.status = 'İptal Edildi' or new.payment_status = 'Reddedildi' then
      for v_item in
        select product_id, quantity
        from public.order_items
        where order_id = old.id
          and product_id is not null
        order by product_id
      loop
        update public.products
        set stock = stock + v_item.quantity
        where id = v_item.product_id;

        if not found then
          raise exception using errcode = 'P0001', message = 'Sipariş stoğu geri yüklenemedi.';
        end if;
      end loop;
    end if;
    new.stock_reserved := false;
  end if;

  return new;
end;
$$;

revoke all on function public.release_order_stock_reservation() from public, anon, authenticated;

drop trigger if exists release_order_stock_reservation on public.orders;
create trigger release_order_stock_reservation
before update of status, payment_status on public.orders
for each row execute function public.release_order_stock_reservation();

create or replace function public.create_customer_order(
  p_customer_name text,
  p_phone text,
  p_city text,
  p_address text,
  p_items jsonb,
  p_payment_method text
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_item_count integer;
  v_distinct_count integer;
  v_available_count integer;
  v_updated_count integer;
  v_subtotal numeric(12,2);
  v_order_id bigint;
begin
  if v_user_id is null then
    raise exception using errcode = 'P0001', message = 'Sipariş vermek için giriş yapmalısınız.';
  end if;

  if p_payment_method is distinct from 'eft' then
    raise exception using errcode = 'P0001', message = 'Şu anda yalnızca havale / EFT siparişi alınabiliyor.';
  end if;

  if p_customer_name is null or length(btrim(p_customer_name)) not between 1 and 160
     or p_phone is null or length(btrim(p_phone)) not between 1 and 40
     or p_city is null or length(btrim(p_city)) not between 1 and 100
     or p_address is null or length(btrim(p_address)) not between 1 and 1000 then
    raise exception using errcode = 'P0001', message = 'Teslimat bilgileri geçersiz.';
  end if;

  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception using errcode = 'P0001', message = 'Sepet bilgileri geçersiz.';
  end if;

  v_item_count := jsonb_array_length(p_items);
  if v_item_count < 1 or v_item_count > 50 then
    raise exception using errcode = 'P0001', message = 'Sepet ürün sayısı geçersiz.';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_items) as entry(value)
    where jsonb_typeof(entry.value) is distinct from 'object'
       or coalesce(entry.value ->> 'product_id', '') !~ '^[0-9]{1,18}$'
       or coalesce(entry.value ->> 'quantity', '') !~ '^[1-9][0-9]?$'
  ) then
    raise exception using errcode = 'P0001', message = 'Sepette geçersiz ürün veya adet var.';
  end if;

  select count(distinct (entry.value ->> 'product_id')::bigint)
  into v_distinct_count
  from jsonb_array_elements(p_items) as entry(value);

  if v_distinct_count <> v_item_count then
    raise exception using errcode = 'P0001', message = 'Sepette aynı ürün birden fazla kez bulunuyor.';
  end if;

  perform product.id
  from public.products as product
  join jsonb_array_elements(p_items) as entry(value)
    on product.id = (entry.value ->> 'product_id')::bigint
  order by product.id
  for update of product;

  select count(*), coalesce(sum(product.price * (entry.value ->> 'quantity')::integer), 0)
  into v_available_count, v_subtotal
  from jsonb_array_elements(p_items) as entry(value)
  join public.products as product
    on product.id = (entry.value ->> 'product_id')::bigint
  where product.active
    and product.stock >= (entry.value ->> 'quantity')::integer;

  if v_available_count <> v_item_count then
    raise exception using errcode = 'P0001', message = 'Bir veya daha fazla ürün stokta yok ya da miktar yetersiz.';
  end if;

  update public.products as product
  set stock = product.stock - (entry.value ->> 'quantity')::integer
  from jsonb_array_elements(p_items) as entry(value)
  where product.id = (entry.value ->> 'product_id')::bigint
    and product.active
    and product.stock >= (entry.value ->> 'quantity')::integer;

  get diagnostics v_updated_count = row_count;
  if v_updated_count <> v_item_count then
    raise exception using errcode = 'P0001', message = 'Stok sipariş sırasında değişti; lütfen sepeti yenileyip tekrar deneyin.';
  end if;

  insert into public.orders (
    user_id, status, payment_method, payment_status, subtotal, shipping_total,
    customer_name, phone, address, city, stock_reserved
  )
  values (
    v_user_id, 'Yeni', 'eft', 'Bekliyor', v_subtotal, 0,
    btrim(p_customer_name), btrim(p_phone), btrim(p_address), btrim(p_city), true
  )
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, name, quantity, unit_price)
  select
    v_order_id,
    product.id,
    product.name,
    (entry.value ->> 'quantity')::integer,
    product.price
  from jsonb_array_elements(p_items) as entry(value)
  join public.products as product
    on product.id = (entry.value ->> 'product_id')::bigint;

  return v_order_id;
end;
$$;

revoke all on function public.create_customer_order(text, text, text, text, jsonb, text) from public, anon;
grant execute on function public.create_customer_order(text, text, text, text, jsonb, text) to authenticated;

notify pgrst, 'reload schema';
commit;
