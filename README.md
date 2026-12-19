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

Servis rol anahtarını veya ödeme sağlayıcı gizli anahtarını yalnızca sunucu tarafındaki ortam değişkenlerinde tutun.

## Ödeme

Banka/EFT akışı hazır arayüzdür. Gerçek kredi kartı ödemesi için PayTR, Iyzico veya benzeri bir sağlayıcının sunucu tarafı API entegrasyonu gereklidir. Kart bilgilerini uygulama veritabanına kaydetmeyin.

## Admin

`profiles` tablosunda kullanıcı kaydındaki `role` değerini `admin` olarak ayarlayın. Üretim ortamında yönetim sayfaları için Supabase RLS politikaları ve oturum kontrolü eklenmelidir.

## WhatsApp

Sipariş bildirimleri: **+90 530 099 40 33**
