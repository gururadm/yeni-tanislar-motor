import Link from "next/link";
import { ArrowRight, Headphones, ShieldCheck, Truck } from "lucide-react";
import { products } from "@/data/products";
import { ProductCard } from "@/components/product-card";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, #ef4444 0, transparent 28%), radial-gradient(circle at 80% 80%, #475569 0, transparent 30%)" }} />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <span className="rounded-full border border-red-500/50 bg-red-500/10 px-3 py-1 text-xs font-bold text-red-400">ARORA ÖZEL ÜRÜNLERİ</span>
          <h1 className="mt-5 max-w-3xl text-4xl font-black leading-tight sm:text-6xl">Motosikletinize <span className="text-red-500">doğru parçayı</span> bulun.</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">Arora, Honda, Yamaha, TVS ve Bajaj modelleri için seçilmiş yedek parçalar.</p>
          <Link href="/urunler" className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-red-600 px-5 font-bold hover:bg-red-500">Ürünleri İncele <ArrowRight size={18} /></Link>
        </div>
      </section>
      <section className="border-b border-slate-200">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-200 px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0">
          {[{ icon: Truck, title: "Hızlı Teslimat", text: "Siparişlerinizi özenle paketleriz" }, { icon: ShieldCheck, title: "Güvenli Ödeme", text: "Banka EFT ve güvenli kart seçeneği" }, { icon: Headphones, title: "WhatsApp Destek", text: "0530 099 40 33" }].map(({ icon: Icon, title, text }) =>
            <div key={title} className="flex items-center gap-3 py-5 md:px-6"><Icon className="text-red-600" /><div><p className="font-bold text-slate-900">{title}</p><p className="text-xs text-slate-500">{text}</p></div></div>
          )}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between"><div><p className="text-sm font-bold text-red-600">ÖNE ÇIKANLAR</p><h2 className="mt-1 text-2xl font-black sm:text-3xl">Popüler ürünler</h2></div><Link href="/urunler" className="hidden text-sm font-bold text-slate-700 hover:text-red-600 sm:block">Tümünü gör →</Link></div>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{products.slice(0, 4).map(product => <ProductCard key={product.id} product={product} />)}</div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {["Arora", "Honda", "Yamaha", "TVS", "Bajaj"].map((brand, index) => <Link key={brand} href={`/urunler?brand=${brand}`} className={`flex h-24 items-center justify-center rounded-2xl text-xl font-black ${index === 0 ? "bg-red-600 text-white" : "border border-slate-200 bg-slate-50 text-slate-800 hover:border-red-300"}`}>{brand}</Link>)}
        </div>
      </section>
    </>
  );
}
