"use client";

import Link from "next/link";
import { Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <button className="rounded-lg p-2 md:hidden" aria-label="Menüyü aç" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <Link href="/" className="min-w-0">
          <span className="block text-[17px] font-black leading-5 text-slate-950 sm:text-xl">YENİ TANİŞLAR</span>
          <span className="block text-xs font-bold tracking-[0.28em] text-red-600">MOTOR</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-700 md:flex md:ml-8">
          <Link href="/urunler" className="hover:text-red-600">Tüm Ürünler</Link>
          <Link href="/urunler?brand=Arora" className="hover:text-red-600">Arora</Link>
          <Link href="/urunler?brand=Honda" className="hover:text-red-600">Honda</Link>
          <Link href="/urunler?brand=Yamaha" className="hover:text-red-600">Yamaha</Link>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link href="/urunler" aria-label="Ara" className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"><Search size={21} /></Link>
          <Link href="/giris" aria-label="Hesabım" className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"><User size={21} /></Link>
          <Link href="/sepet" aria-label="Sepet" className="relative rounded-lg p-2 text-slate-700 hover:bg-slate-100">
            <ShoppingCart size={22} />
            {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">{count}</span>}
          </Link>
        </div>
      </div>
      {open && (
        <nav className="border-t border-slate-100 px-4 py-3 md:hidden">
          <div className="grid grid-cols-2 gap-2">
            {[["Tüm Ürünler", "/urunler"], ["Arora", "/urunler?brand=Arora"], ["Honda", "/urunler?brand=Honda"], ["Yamaha", "/urunler?brand=Yamaha"], ["TVS", "/urunler?brand=TVS"], ["Bajaj", "/urunler?brand=Bajaj"]].map(([label, href]) =>
              <Link key={href} href={href} onClick={() => setOpen(false)} className="rounded-lg bg-slate-50 px-3 py-3 text-sm font-semibold">{label}</Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
