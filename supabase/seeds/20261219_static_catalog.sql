begin;

lock table public.products in share row exclusive mode;

create temporary table ytm_product_seed (
  id bigint primary key,
  name text not null,
  slug text not null unique,
  brand text not null,
  category text not null,
  price numeric(12,2) not null,
  old_price numeric(12,2),
  stock integer not null,
  image text not null,
  description text not null,
  active boolean not null default true
) on commit drop;

insert into ytm_product_seed
  (id, name, slug, brand, category, price, old_price, stock, image, description)
values
  (1, 'Arora Beatrix Ön Fren Balatası', 'arora-beatrix-on-fren-balatasi', 'Arora', 'Fren Sistemi', 485, 560, 18, '/images/parts/brake-pad.svg', 'Arora Beatrix ve benzeri modeller için güvenilir ön fren balatası.'),
  (2, 'Honda PCX 125 Air Filtre', 'honda-pcx-125-air-filtre', 'Honda', 'Filtreler', 720, null, 24, '/images/parts/filter.svg', 'Honda PCX 125 motor performansı için hava filtresi.'),
  (3, 'Yamaha NMAX 125 Arka Amortisör', 'yamaha-nmax-125-arka-amortisor', 'Yamaha', 'Süspansiyon', 2450, 2690, 7, '/images/parts/shock.svg', 'Yamaha NMAX 125 uyumlu çiftli arka amortisör seti.'),
  (4, 'TVS Apache RTR 200 Yağ Filtresi', 'tvs-apache-rtr-200-yag-filtresi', 'TVS', 'Filtreler', 390, null, 31, '/images/parts/filter.svg', 'Apache RTR 200 serisi için orijinal uyumlu yağ filtresi.'),
  (5, 'Bajaj Pulsar NS200 Zincir Dişli Seti', 'bajaj-pulsar-ns200-zincir-disli-seti', 'Bajaj', 'Aktarma', 1890, null, 12, '/images/parts/chain.svg', 'Pulsar NS200 için dayanaklı zincir ve dişli seti.'),
  (6, 'Arora Zonguldak 150 Akü', 'arora-zonguldak-150-aku', 'Arora', 'Elektrik', 1680, 1850, 9, '/images/parts/battery.svg', 'Bakım gerektirmeyen 12V motosiklet aküsü.'),
  (7, 'Honda ACTIVA V Kayışı', 'honda-activa-v-kayisi', 'Honda', 'Aktarma', 945, null, 15, '/images/parts/belt.svg', 'ACTIVA V için güç aktarım kayışı.'),
  (8, 'Yamaha MT-25 Ön Fren Diski', 'yamaha-mt25-on-fren-diski', 'Yamaha', 'Fren Sistemi', 2250, null, 6, '/images/parts/disc.svg', 'MT-25 serisi için yüksek dayanımlı ön fren diski.');

do $$
begin
  if exists (
    select 1
    from ytm_product_seed as seed
    join public.products as product on product.id = seed.id
    where product.slug <> seed.slug
  ) then
    raise exception 'Seed durduruldu: hedef ürün ID''lerinden en az biri başka bir ürüne ait.';
  end if;

  if exists (
    select 1
    from ytm_product_seed as seed
    join public.products as product on product.slug = seed.slug
    where product.id <> seed.id
  ) then
    raise exception 'Seed durduruldu: katalog slug''ı mevcut veritabanında farklı bir ID kullanıyor.';
  end if;

  if exists (
    select 1
    from ytm_product_seed as seed
    join public.products as product on product.id = seed.id
    where row(product.name, product.brand, product.category, product.price, product.old_price, product.stock, product.image, product.description, product.active)
      is distinct from
          row(seed.name, seed.brand, seed.category, seed.price, seed.old_price, seed.stock, seed.image, seed.description, seed.active)
  ) then
    raise exception 'Seed durduruldu: mevcut katalog verisi ile seed fiyatı/stoku veya ürün bilgisi farklı. Mevcut veriyi inceleyip katalog kaynağını eşleştirin.';
  end if;
end;
$$;

insert into public.products
  (id, name, slug, brand, category, price, old_price, stock, image, description, active)
select
  id, name, slug, brand, category, price, old_price, stock, image, description, active
from ytm_product_seed
order by id
on conflict do nothing;

do $$
begin
  if (
    select count(*)
    from ytm_product_seed as seed
    join public.products as product
      on product.id = seed.id and product.slug = seed.slug
    where row(product.name, product.brand, product.category, product.price, product.old_price, product.stock, product.image, product.description, product.active)
      is not distinct from
          row(seed.name, seed.brand, seed.category, seed.price, seed.old_price, seed.stock, seed.image, seed.description, seed.active)
  ) <> (select count(*) from ytm_product_seed) then
    raise exception 'Seed tamamlanmadı: ürün kayıtlarından biri eşleşmedi; işlem geri alındı.';
  end if;
end;
$$;

select pg_catalog.setval(
  pg_catalog.pg_get_serial_sequence('public.products', 'id'),
  (select max(id) from public.products),
  true
);

commit;
