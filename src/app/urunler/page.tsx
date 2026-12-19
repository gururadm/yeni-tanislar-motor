import { products, categories } from "@/data/products";
import { ProductCard } from "@/components/product-card";
import { Suspense } from "react";

export default function ProductsPage({ searchParams }: { searchParams: Promise<{ brand?: string; category?: string; q?: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8">Ürünler yükleniyor...</div>}>
      <ProductList searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductList({ searchParams }: { searchParams: Promise<{ brand?: string; category?: string; q?: string }> }) {
  const params = await searchParams;
  const query = params.q?.toLowerCase();
  const filtered = products.filter(product =>
    (!params.brand || product.brand === params.brand) &&
    (!params.category || product.category === params.category) &&
    (!query || `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(query))
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">{params.brand ? `${params.brand} Ürünleri` : "Tüm Ürünler"}</h1>
      <form className="mt-5 flex gap-2">
        <input name="q" defaultValue={params.q} placeholder="Ürün ara..." className="h-12 min-w-0 flex-1 rounded-xl border border-slate-300 px-4 outline-none focus:border-red-500" />
        <button className="rounded-xl bg-slate-950 px-5 font-bold text-white">Ara</button>
      </form>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        <a href="/urunler" className="whitespace-nowrap rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-white">Tümü</a>
        {categories.map(category => <a key={category} href={`/urunler?category=${encodeURIComponent(category)}`} className="whitespace-nowrap rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold">{category}</a>)}
      </div>
      {filtered.length ? <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{filtered.map(product => <ProductCard key={product.id} product={product} />)}</div> :
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 py-16 text-center"><p className="font-bold">Ürün bulunamadı</p><a href="/urunler" className="mt-2 inline-block text-sm text-red-600">Tüm ürünleri göster</a></div>}
    </div>
  );
}
