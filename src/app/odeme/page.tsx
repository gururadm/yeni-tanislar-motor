"use client";

import { useState } from "react";
import { CreditCard, Landmark, MessageCircle } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/components/product-card";

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const [payment, setPayment] = useState("eft");
  const [done, setDone] = useState(false);

  if (!items.length && !done) return <div className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="text-2xl font-black">Ödeme için sepetinizde ürün bulunmuyor.</h1></div>;
  if (done) return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">✓</div><h1 className="mt-5 text-3xl font-black">Siparişiniz alındı</h1><p className="mt-3 text-slate-600">Yeni Tanışlar Motor ekibi siparişinizi inceleyecektir.</p><a href={`https://wa.me/905300994033?text=${encodeURIComponent("Yeni sipariş oluşturuldu. Sipariş detaylarını kontrol edin.")}`} target="_blank" rel="noreferrer" className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-emerald-600 px-5 font-bold text-white"><MessageCircle size={20} /> WhatsApp'tan Bildir</a></div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Ödeme ve Teslimat</h1>
      <form onSubmit={(event) => { event.preventDefault(); clear(); setDone(true); }} className="mt-6 grid gap-6 md:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 p-5"><h2 className="font-black">Teslimat Bilgileri</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><input required name="firstName" placeholder="Ad" className="h-12 rounded-xl border border-slate-300 px-4" /><input required name="lastName" placeholder="Soyad" className="h-12 rounded-xl border border-slate-300 px-4" /><input required name="phone" type="tel" placeholder="Telefon" className="h-12 rounded-xl border border-slate-300 px-4" /><input required name="city" placeholder="İl" className="h-12 rounded-xl border border-slate-300 px-4" /><textarea required name="address" placeholder="Açık adres" className="min-h-24 rounded-xl border border-slate-300 px-4 py-3 sm:col-span-2" /></div></section>
          <section className="rounded-2xl border border-slate-200 p-5"><h2 className="font-black">Ödeme Yöntemi</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><button type="button" onClick={() => setPayment("eft")} className={`flex items-start gap-3 rounded-xl border p-4 text-left ${payment === "eft" ? "border-red-600 bg-red-50" : "border-slate-200"}`}><Landmark className="mt-0.5 text-red-600" /><div><b className="block text-sm">Banka Havalesi / EFT</b><span className="mt-1 block text-xs text-slate-500">Sipariş sonrası banka bilgileri</span></div></button><button type="button" onClick={() => setPayment("card")} className={`flex items-start gap-3 rounded-xl border p-4 text-left ${payment === "card" ? "border-red-600 bg-red-50" : "border-slate-200"}`}><CreditCard className="mt-0.5 text-red-600" /><div><b className="block text-sm">Güvenli Kredi Kartı</b><span className="mt-1 block text-xs text-slate-500">Yetkili ödeme sağlayıcısı üzerinden</span></div></button></div>{payment === "eft" && <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">Siparişiniz oluşturulduktan sonra banka hesap bilgileri e-posta ve WhatsApp ile paylaşılacaktır.</p>}</section>
        </div>
        <aside className="h-fit rounded-2xl bg-slate-950 p-5 text-white"><h2 className="font-bold">Ödenecek Tutar</h2><p className="mt-4 text-3xl font-black">{formatPrice(subtotal)}</p><button className="mt-6 h-12 w-full rounded-xl bg-red-600 font-bold">Siparişi Tamamla</button><p className="mt-3 text-center text-xs text-slate-400">Sipariş gönderiminiz güvenli olarak işlenir.</p></aside>
      </form>
    </div>
  );
}
