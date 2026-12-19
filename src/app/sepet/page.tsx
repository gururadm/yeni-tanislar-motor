"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/components/product-card";

export default function CartPage() {
  const { items, subtotal, setQuantity, remove } = useCart();
  if (!items.length) return <div className="mx-auto max-w-7xl px-4 py-20 text-center"><h1 className="text-3xl font-black">Sepetiniz boş</h1><p className="mt-2 text-slate-500">Beğendiğiniz parçaları sepete ekleyin.</p><Link href="/urunler" className="mt-6 inline-flex h-12 items-center rounded-xl bg-red-600 px-5 font-bold text-white">Alışverişe Başla</Link></div>;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">Sepetim</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 px-4">
          {items.map(item => <div key={item.id} className="flex gap-3 py-4 sm:gap-5">
            <div className="relative h-24 w-24 shrink-0 rounded-xl bg-slate-50"><Image src={item.image} alt={item.name} fill className="object-contain p-3" /></div>
            <div className="min-w-0 flex-1"><p className="text-xs font-bold text-red-600">{item.brand}</p><Link href={`/urun/${item.slug}`} className="mt-1 block text-sm font-bold sm:text-base">{item.name}</Link><p className="mt-2 font-black">{formatPrice(item.price)}</p></div>
            <div className="flex flex-col items-end justify-between"><button onClick={() => remove(item.id)} aria-label="Ürünü kaldır" className="p-1 text-slate-400 hover:text-red-600"><Trash2 size={18} /></button><div className="flex h-9 items-center rounded-lg border border-slate-200"><button onClick={() => setQuantity(item.id, item.quantity - 1)} className="px-2"><Minus size={14} /></button><span className="w-8 text-center text-sm font-bold">{item.quantity}</span><button onClick={() => setQuantity(item.id, item.quantity + 1)} className="px-2"><Plus size={14} /></button></div></div>
          </div>)}
        </div>
        <aside className="h-fit rounded-2xl bg-slate-950 p-5 text-white"><h2 className="font-bold">Sipariş Özeti</h2><div className="mt-5 flex justify-between text-sm"><span className="text-slate-300">Ara Toplam</span><b>{formatPrice(subtotal)}</b></div><div className="mt-3 flex justify-between text-sm"><span className="text-slate-300">Kargo</span><span>Hesaplanacak</span></div><div className="my-5 border-t border-slate-800" /><div className="flex justify-between"><span>Toplam</span><b className="text-xl">{formatPrice(subtotal)}</b></div><Link href="/odeme" className="mt-5 flex h-12 items-center justify-center rounded-xl bg-red-600 font-bold">Ödemeye Geç</Link></aside>
      </div>
    </div>
  );
}
