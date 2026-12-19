"use client";

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, ShieldCheck, ShoppingCart, Truck } from "lucide-react";
import { products } from "@/data/products";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/components/product-card";
import { use } from "react";

export function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const product = products.find(item => item.slug === slug);
  const { add } = useCart();
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav className="mb-5 text-sm text-slate-500"><Link href="/">Ana Sayfa</Link> / <Link href="/urunler">{product.brand}</Link> / <span className="text-slate-900">{product.name}</span></nav>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-square rounded-2xl border border-slate-200 bg-slate-50"><Image src={product.image} alt={product.name} fill className="object-contain p-10" /></div>
        <div>
          <p className="text-sm font-bold text-red-600">{product.brand} • {product.category}</p>
          <h1 className="mt-2 text-3xl font-black leading-tight">{product.name}</h1>
          <p className="mt-3 text-slate-600">{product.description}</p>
          <div className="mt-6">
            {product.oldPrice && <p className="text-sm text-slate-400 line-through">{formatPrice(product.oldPrice)}</p>}
            <p className="text-3xl font-black text-slate-950">{formatPrice(product.price)}</p>
            <p className="mt-2 text-sm font-semibold text-emerald-600">{product.stock > 0 ? `Stokta (${product.stock} adet)` : "Stokta yok"}</p>
          </div>
          <button onClick={() => add(product)} className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-red-600 font-bold text-white hover:bg-red-700"><ShoppingCart size={20} /> Sepete Ekle</button>
          <a href={`https://wa.me/905300994033?text=${encodeURIComponent(`${product.name} ürünü hakkında bilgi almak istiyorum.`)}`} target="_blank" rel="noreferrer" className="mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-xl border border-emerald-600 font-bold text-emerald-700"><MessageCircle size={20} /> WhatsApp'tan Sor</a>
          <div className="mt-6 grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm"><p className="flex items-center gap-2"><Truck size={18} className="text-red-600" /> Hızlı ve güvenli kargo</p><p className="flex items-center gap-2"><ShieldCheck size={18} className="text-red-600" /> Güvenli ödeme seçenekleri</p></div>
        </div>
      </div>
    </div>
  );
}
