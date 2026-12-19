"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import type { Product } from "@/data/products";
import { useCart } from "@/lib/cart";

export function formatPrice(price: number) {
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(price);
}

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/urun/${product.slug}`} className="relative block aspect-square bg-slate-50">
        <Image src={product.image} alt={product.name} fill className="object-contain p-8 transition group-hover:scale-105" />
        {product.oldPrice && <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white">%{Math.round((1 - product.price / product.oldPrice) * 100)} İNDİRİM</span>}
      </Link>
      <div className="p-4">
        <p className="text-xs font-bold uppercase text-red-600">{product.brand}</p>
        <Link href={`/urun/${product.slug}`} className="mt-1 block min-h-12 text-sm font-bold leading-6 text-slate-900 hover:text-red-600">{product.name}</Link>
        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            {product.oldPrice && <p className="text-xs text-slate-400 line-through">{formatPrice(product.oldPrice)}</p>}
            <p className="text-lg font-black text-slate-950">{formatPrice(product.price)}</p>
          </div>
          <button onClick={() => add(product)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white hover:bg-red-600" aria-label={`${product.name} sepete ekle`}><ShoppingCart size={18} /></button>
        </div>
      </div>
    </article>
  );
}
