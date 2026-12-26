"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Image as ImageIcon, LoaderCircle, PackagePlus, RefreshCw } from "lucide-react";

type Product = {
  id: number; name: string | null; url: string; price: number | null; old_price: number | null;
  public_price: number | null; member_price: number | null; discount_percent: number | null;
  product_code: string | null; description: string | null; image_url: string | null;
  stock_status: string | null; brand: string | null; category: string | null; last_checked_at: string | null;
};

export default function StilmotoManager() {
  const [urls, setUrls] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");

  const load = useCallback(async () => {
    setError("");
    const response = await fetch("/api/admin/stilmoto", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Ürünler yüklenemedi.");
    setProducts(data.products || []);
  }, []);

  useEffect(() => { void load().catch((e: unknown) => setError(e instanceof Error ? e.message : "Bir hata oluştu.")); }, [load]);

  async function importProducts() {
    const list = [...new Set(urls.split(/[\n,;\s]+/).map((v) => v.trim()).filter(Boolean))];
    if (!list.length) { setError("Önce Stilmoto ürün linklerini yapıştır."); return; }
    if (list.length > 20) { setError("Tek seferde en fazla 20 link ekleyebilirsin."); return; }
    setBusy(true); setError(""); setMessage("");
    let ok = 0; const failures: string[] = [];
    for (let i = 0; i < list.length; i++) {
      setProgress(`${i + 1}/${list.length} ürün işleniyor…`);
      try {
        const response = await fetch("/api/admin/stilmoto", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: list[i] }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Aktarılamadı");
        ok++;
      } catch (e) { failures.push(`${list[i]} — ${e instanceof Error ? e.message : "Hata"}`); }
    }
    setProgress(""); setBusy(false); setUrls("");
    setMessage(`${ok} ürün başarıyla aktarıldı${failures.length ? `, ${failures.length} ürün aktarılamadı.` : "."}`);
    if (failures.length) setError(failures.join("\n"));
    try { await load(); } catch (e) { setError(e instanceof Error ? e.message : "Liste yenilenemedi."); }
  }

  async function refreshOne(url: string) {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin/stilmoto", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Güncellenemedi.");
      setMessage("Ürün bilgileri yeniden kontrol edildi."); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Bir hata oluştu."); }
    finally { setBusy(false); }
  }

  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    <Link href="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600"><ArrowLeft size={16}/> Yönetim paneli</Link>
    <div className="mt-5 flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-bold tracking-wide text-red-600">TEDARİKÇİ KATALOĞU</p><h1 className="mt-1 text-3xl font-black">Stilmoto ürün aktarımı</h1><p className="mt-2 max-w-2xl text-sm text-slate-600">Ürün linklerini ekle; ürün adı, herkese açık fiyat, açıklama ve görsel bilgileri alınabildiği ölçüde kataloğa kaydedilir.</p></div><button onClick={() => void load().catch(e => setError(e.message))} disabled={busy} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold disabled:opacity-50"><RefreshCw size={16}/> Listeyi yenile</button></div>
    <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><label htmlFor="stilmoto-urls" className="block text-sm font-bold">Stilmoto ürün linkleri</label><textarea id="stilmoto-urls" value={urls} onChange={e => setUrls(e.target.value)} rows={5} placeholder="Her satıra bir ürün linki yapıştır…" className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-red-500"/><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-500">En fazla 20 link. Aynı ürün linki tekrar eklenirse yeni kayıt açılmaz, mevcut kayıt güncellenir.</p><button onClick={() => void importProducts()} disabled={busy || !urls.trim()} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50">{busy ? <LoaderCircle className="animate-spin" size={16}/> : <PackagePlus size={16}/>} Ürünleri aktar</button></div>{progress && <p className="mt-3 text-sm font-semibold text-slate-700">{progress}</p>}{message && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}{error && <pre role="alert" className="mt-3 whitespace-pre-wrap rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</pre>}</section>
    <div className="mt-8 flex items-center justify-between"><h2 className="text-xl font-black">Aktarılan ürünler <span className="text-slate-400">({products.length})</span></h2></div>
    {products.length === 0 ? <div className="mt-4 rounded-2xl border border-dashed p-10 text-center text-sm text-slate-500"><PackagePlus className="mx-auto mb-3"/>Henüz ürün aktarılmadı.</div> : <div className="mt-4 grid gap-3">{products.map(product => <article key={product.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center">{product.image_url ? <img src={product.image_url} alt={product.name || "Ürün"} className="h-24 w-24 rounded-xl border object-contain"/> : <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-slate-100 text-slate-400"><ImageIcon/></div>}<div className="min-w-0 flex-1"><h3 className="font-bold">{product.name || "İsimsiz ürün"}</h3><p className="mt-1 break-all text-xs text-slate-500">{product.product_code || "Kod yok"} · {product.brand || "Marka yok"}</p><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm"><span>Genel fiyat: <b>{product.public_price ?? product.price ?? "—"} ₺</b></span><span>Üye fiyatı: <b>{product.member_price == null ? "Yetkili veri bekleniyor" : `${product.member_price} ₺`}</b></span>{product.discount_percent != null && <span>İndirim: %{product.discount_percent}</span>}</div><a href={product.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-red-600">Stilmoto'da aç <ExternalLink size={12}/></a></div><button onClick={() => void refreshOne(product.url)} disabled={busy} className="rounded-xl border px-3 py-2 text-sm font-semibold disabled:opacity-50">Yeniden kontrol et</button></article>)}</div>}
    <p className="mt-6 text-xs leading-5 text-slate-500">Not: Bu aktarım herkese açık ürün sayfasındaki bilgileri okur. Üyelik hesabına özel indirim fiyatı, Stilmoto'nun izin verdiği bir API veya veri akışı sağlanmadan alınmaz. Bu sayfa mağazanın satış fiyatını ve kendi stoklarını değiştirmez.</p>
  </main>;
}
