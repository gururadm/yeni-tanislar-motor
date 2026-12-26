import { connection } from "next/server";
import { products, categories } from "@/data/products";
import { ProductCard } from "@/components/product-card";
import { getStilmotoCatalog } from "@/lib/stilmoto-catalog";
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
  await connection();
  const supplierProducts = await getStilmotoCatalog();
  const query = params.q?.trim().toLocaleLowerCase("tr");
  const filtered = products.filter(product =>
    (!params.brand || product.brand === params.brand) &&
    (!params.category || product.category === params.category) &&
    (!query || `${product.name} ${product.brand} ${product.category}`.toLocaleLowerCase("tr").includes(query))
  );
  const imported = supplierProducts.filter(product =>
    (!params.brand || (product.brand || "").toLocaleLowerCase("tr") === params.brand.toLocaleLowerCase("tr")) &&
    (!params.category || product.category === params.category) &&
    (!query || `${product.name || ""} ${product.brand || ""} ${product.category || ""} ${product.product_code || ""}`.toLocaleLowerCase("tr").includes(query))
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-black">{params.brand ? `${params.brand} Ürünleri` : "Tüm Ürünler"}</h1>
      <p className="mt-2 text-sm text-slate-500">Mağaza ürünleri ve tedarikçi kataloğu.</p>
      <form className="mt-5 flex gap-2">
        <input name="q" defaultValue={params.q} placeholder="Ürün ara..." className="h-12 min-w-0 flex-1 rounded-xl border border-slate-300 px-4 outline-none focus:border-red-500" />
        <button className="rounded-xl bg-slate-950 px-5 font-bold text-white">Ara</button>
      </form>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        <a href="/urunler" className="whitespace-nowrap rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-white">Tümü</a>
        {categories.map(category => <a key={category} href={`/urunler?category=${encodeURIComponent(category)}`} className="whitespace-nowrap rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold">{category}</a>)}
      </div>
      {imported.length > 0 && <>
        <div className="mt-8 flex items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-red-600">TEDARİKÇİ KATALOĞU</p><h2 className="mt-1 text-xl font-black">Stilmoto ürünleri</h2></div><span className="text-xs text-slate-500">{imported.length} ürün</span></div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {imported.map(product => <article key={product.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <a href={product.url} target="_blank" rel="noopener noreferrer" className="block">
              <div className="flex aspect-square items-center justify-center bg-slate-50 p-4">
                {product.image_url ? <img src={product.image_url} alt={product.name || "Motosiklet yedek parçası"} loading="lazy" className="h-full w-full object-contain" /> : <PackagePlaceholder />}
              </div>
              <div className="p-4">
                <p className="text-xs font-bold uppercase text-red-600">{product.brand || "Motosiklet yedek parça"}</p>
                <h3 className="mt-1 line-clamp-2 min-h-12 text-sm font-bold leading-6 text-slate-900">{product.name || "Ürün"}</h3>
                {product.product_code && <p className="mt-1 text-xs text-slate-500">Kod: {product.product_code}</p>}
                <p className="mt-3 text-lg font-black">{product.public_price != null || product.price != null ? `${Number(product.public_price ?? product.price).toLocaleString("tr-TR", {minimumFractionDigits: 2})} ₺` : "Fiyat sorunuz"}</p>
                <span className="mt-2 inline-block text-xs font-semibold text-red-600">Tedarikçi sayfasını aç →</span>
              </div>
            </a>
          </article>)}
        </div>
        <p className="mt-3 text-xs text-slate-500">Tedarikçi fiyatı bilgilendirme amaçlıdır; mağazanın satış fiyatı ve stok durumu değildir. Üyeye özel tedarikçi fiyatları herkese açık gösterilmez.</p>
      </>}
      <div className="mt-9 flex items-end justify-between"><h2 className="text-xl font-black">Mağaza ürünleri</h2><span className="text-xs text-slate-500">{filtered.length} ürün</span></div>
      {filtered.length ? <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{filtered.map(product => <ProductCard key={product.id} product={product} />)}</div> :
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 py-12 text-center"><p className="font-bold">Bu filtrede mağaza ürünü bulunamadı.</p><a href="/urunler" className="mt-2 inline-block text-sm text-red-600">Tüm ürünleri göster</a></div>}
    </div>
  );
}

function PackagePlaceholder() {
  return <div className="flex h-full w-full items-center justify-center text-5xl text-slate-300">🏍️</div>;
}
