import { Package } from "lucide-react";
import Link from "next/link";

export default function OrdersPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black">Siparişlerim</h1>
      <div className="mt-7 rounded-2xl border border-dashed border-slate-300 py-16 text-center">
        <Package className="mx-auto text-slate-300" size={42} />
        <p className="mt-3 font-bold">Henüz siparişiniz bulunmuyor</p>
        <Link href="/urunler" className="mt-3 inline-block text-sm font-bold text-red-600">Ürünlere göz atın</Link>
      </div>
    </div>
  );
}
