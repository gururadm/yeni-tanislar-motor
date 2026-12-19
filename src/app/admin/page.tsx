import { Package, ShoppingBag, Users } from "lucide-react";
import { products } from "@/data/products";

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between"><div><p className="text-sm font-bold text-red-600">YÖNETİM PANELİ</p><h1 className="mt-1 text-3xl font-black">Genel Bakış</h1></div><button className="h-11 rounded-xl bg-red-600 px-4 text-sm font-bold text-white">Yeni Ürün</button></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">{[{ icon: ShoppingBag, label: "Siparişler", value: "0" }, { icon: Package, label: "Ürünler", value: String(products.length) }, { icon: Users, label: "Müşteriler", value: "0" }].map(({ icon: Icon, label, value }) => <div key={label} className="rounded-2xl border border-slate-200 p-5"><Icon className="text-red-600" /><p className="mt-4 text-sm text-slate-500">{label}</p><p className="mt-1 text-3xl font-black">{value}</p></div>)}</div>
      <section className="mt-8"><h2 className="text-xl font-black">Ürünler</h2><div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-slate-50"><tr><th className="p-4">Ürün</th><th className="p-4">Marka</th><th className="p-4">Fiyat</th><th className="p-4">Stok</th></tr></thead><tbody>{products.map(product => <tr key={product.id} className="border-t border-slate-100"><td className="p-4 font-semibold">{product.name}</td><td className="p-4">{product.brand}</td><td className="p-4">{product.price} TL</td><td className="p-4">{product.stock}</td></tr>)}</tbody></table></div></section>
    </div>
  );
}
