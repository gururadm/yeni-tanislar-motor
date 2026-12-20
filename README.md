# Yeni Tanışlar Motor

Next.js, TypeScript, Tailwind CSS ve Supabase ile hazırlanmış motosiklet yedek parça e-ticaret uygulaması.

## iPhone'ta çalıştırma

1. GitHub reposunu GitHub Mobil uygulamasında açın.
2. **Code** → **Codespaces** → **Create codespace** seçeneklerini kullanın.
3. Terminalde çalıştırın:

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Supabase kurulumu

1. Supabase üzerinde yeni proje oluşturun.
2. SQL Editor'de `supabase/schema.sql` dosyasının içeriğini çalıştırın.
3. Project Settings → API bölümünden URL ve anon key değerlerini alın.
4. `.env.local` dosyasındaki değerleri doldurun.

Bu uygulama Supabase anon key'i ve RLS kullanır; servis rol anahtarı gerekmez ve istemciye eklenmemelidir.

## Ödeme

Banka/EFT siparişleri ödeme onayı alınana kadar beklemede tutulur. Gerçek kredi kartı entegrasyonu yoktur; kart seçeneği devre dışıdır.

## Admin

Yönetici rolü yalnızca Supabase SQL Editor'de yetkili biri tarafından `profiles.role` alanı güncellenerek verilir. Admin sayfası ve sipariş güncelleme uç noktası oturumu ve rolü sunucuda doğrular.

## Sipariş migration'ı

Yeni bir veritabanında sırasıyla `supabase/schema.sql`, ardından şu migration dosyalarını SQL Editor'de çalıştırın:

1. `supabase/migrations/20261219_secure_customer_orders.sql`
2. `supabase/migrations/20261219170000_order_inventory_and_status_checks.sql`

`20261219_secure_customer_orders.sql` RLS ve güvenli sipariş RPC'sini kurar. Sonraki migration mevcut sipariş tablosuna stok rezervasyonu kolonunu/constraint'leri ekler, eşzamanlı stok düşümünü ve EFT durum geçişlerini güvenceye alır. Mevcut veritabanında `schema.sql` tekrar çalıştırılmaz. İlk migration daha önce uygulanmışsa yalnızca yeni `20261219170000_order_inventory_and_status_checks.sql` migration'ını çalıştırın.

Migration, mevcut siparişlerde desteklenmeyen status/payment değerleri varsa durur; bu kayıtları gözden geçirmeden otomatik dönüştürmez. Bu migration:

- Stok miktarını ürün satırlarını ID sırasıyla kilitleyerek kontrol edip transaction içinde düşürür.
- Sipariş oluşturma başarısız olursa sipariş ve stok değişikliklerini aynı transaction içinde geri alır.
- EFT onayında stoğu kesinleştirir; EFT reddi veya sipariş iptalinde rezerve stoğu geri yükler.
- Ödeme onayı olmadan siparişin hazırlanma/kargoya geçişini engeller.

Migration sonrasında bir kullanıcıyı yönetici yapmak için SQL Editor'de şu sorguyu, doğru e-posta adresiyle çalıştırın:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'admin@example.com');
```

Sipariş oluşturmadan önce `public.products` tablosunda satışa açık ürünler bulunmalıdır. Mevcut katalog hâlâ `src/data/products.ts` içindeki örnek listedir; `supabase/seeds/20261219_static_catalog.sql` dosyası bu örnek kayıtları yalnızca ID, slug, fiyat ve stok birebir çakışmıyorsa ekler; çakışmada transaction'ı iptal eder. Çalıştırmadan önce seed fiyat/stoklarının gerçek veriler olduğundan emin olun. Sipariş API'si fiyat ve stok uygunluğunu Supabase'den doğrular, tarayıcıdan gelen fiyatı kullanmaz.

Müşteri siparişi oluştururken oturum açmalıdır. Misafir siparişleri şu an desteklenmez; herkese açık sipariş okuma politikası eklenmemiştir. EFT onayı bekleyen siparişler stok rezerve eder; rezervasyon admin tarafından reddetme/iptal ile serbest bırakılır. Otomatik zaman aşımı/iade akışı mevcut değildir.

## WhatsApp

Sipariş bildirimleri: **+90 530 099 40 33**
