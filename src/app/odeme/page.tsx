"use client";

import { useState } from "react";
import Link from "next/link";
import { CreditCard, Landmark, MessageCircle } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format-price";

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState<number | null>(null);

  async function createOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: `${String(form.get("firstName"))} ${String(form.get("lastName"))}`.trim(),
          phone: form.get("phone"),
          city: form.get("city"),
          address: form.get("address"),
          payment_method: "eft",
          items: items.map(item => ({ product_id: item.id, quantity: item.quantity })),
        }),
      });
      const result = await response.json() as { error?: string; orderId?: number };
      if (!response.ok || !result.orderId) throw new Error(result.error ?? "Sipariş oluşturulamadı.");
      setOrderId(result.orderId);
      clear();
      setDone(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Sipariş oluşturulamadı.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!items.length && !done) return <div className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="text-2xl font-black">Ödeme için sepetinizde ürün bulunmuyor.</h1><Link href="/urunler" className="mt-4 inline-block text-red-600">Ürünlere dön</Link></div>;
  if (done) return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">✓</div>
      <h1 className="mt-5 text-3xl font-black">Siparişiniz alındı</h1>
      <p className="mt-3 text-slate-600">Sipariş #{orderId} oluşturuldu. EFT ödemeniz onaylanana kadar ödeme durumu beklemede kalacaktır.</p>
      <Link href="/hesabim/siparisler" className="mt-5 inline-flex h-12 items-center rounded-xl bg-slate-950 px-5 font-bold text-white">Siparişlerimi Gör</Link>
      <a href={`https://wa.me/905300994033?text=${encodeURIComponent(`Sipariş #${orderId} hakkında bilgi almak istiyorum.`)}`} target="_blank" rel="noreferrer" className="mx-auto mt-3 flex h-12 w-fit items-center gap-2 rounded-xl bg-emerald-600 px-5 font-bold text-white"><MessageCircle size={20} /> WhatsApp&apos;tan İletişim</a>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Ödeme ve Teslimat</h1>
      <p className="mt-2 text-sm text-slate-600">Sipariş vermek için <Link href="/giris?next=/odeme" className="font-bold text-red-600">müşteri hesabınızla giriş yapın</Link>. Sipariş geçmişiniz hesabınıza kaydedilir.</p>
      <form onSubmit={createOrder} className="mt-6 grid gap-6 md:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 p-5">
            <h2 className="font-black">Teslimat Bilgileri</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input required name="firstName" maxLength={80} placeholder="Ad" className="h-12 rounded-xl border border-slate-300 px-4" />
              <input required name="lastName" maxLength={80} placeholder="Soyad" className="h-12 rounded-xl border border-slate-300 px-4" />
              <input required name="phone" type="tel" maxLength={40} placeholder="Telefon" className="h-12 rounded-xl border border-slate-300 px-4" />
              <input required name="city" maxLength={100} placeholder="İl" className="h-12 rounded-xl border border-slate-300 px-4" />
              <textarea required name="address" maxLength={1000} placeholder="Açık adres" className="min-h-24 rounded-xl border border-slate-300 px-4 py-3 sm:col-span-2" />
            </div>
          </section>
          <section className="rounded-2xl border border-slate-200 p-5">
            <h2 className="font-black">Ödeme Yöntemi</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-red-600 bg-red-50 p-4"><Landmark className="mt-0.5 text-red-600" /><div><b className="block text-sm">Banka Havalesi / EFT</b><span className="mt-1 block text-xs text-slate-600">Ödeme onayı yönetici tarafından yapılır.</span></div></div>
              <div aria-disabled="true" className="flex cursor-not-allowed items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 opacity-60"><CreditCard className="mt-0.5 text-slate-500" /><div><b className="block text-sm">Kredi kartı</b><span className="mt-1 block text-xs text-slate-600">Şu anda kullanılamıyor; kart ödeme entegrasyonu yapılmadı.</span></div></div>
            </div>
          </section>
        </div>
        <aside className="h-fit rounded-2xl bg-slate-950 p-5 text-white">
          <h2 className="font-bold">Ödenecek Tutar</h2>
          <p className="mt-4 text-3xl font-black">{formatPrice(subtotal)}</p>
          <p className="mt-2 text-sm text-slate-300">Ödeme yöntemi: Havale / EFT · Beklemede</p>
          {error && <div role="alert" className="mt-4 rounded-lg bg-red-900/50 p-3 text-sm text-red-100">{error}{error.includes("giriş") && <> <Link href="/giris?next=/odeme" className="font-bold underline">Giriş yap</Link></>}</div>}
          <button disabled={submitting} className="mt-6 h-12 w-full rounded-xl bg-red-600 font-bold disabled:opacity-50">{submitting ? "Sipariş kaydediliyor..." : "EFT Siparişini Oluştur"}</button>
          <p className="mt-3 text-center text-xs text-slate-400">Sipariş ve ürün fiyatları güvenli biçimde sunucuda doğrulanır.</p>
        </aside>
      </form>
    </div>
  );
}
