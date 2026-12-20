import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, getAuthenticatedUser } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format-price";

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-10">Siparişler yükleniyor...</div>}>
      <CustomerOrders />
    </Suspense>
  );
}

async function CustomerOrders() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <div className="mx-auto max-w-5xl px-4 py-10">Supabase bağlantı ayarları yapılmamış.</div>;

  const user = await getAuthenticatedUser(supabase);
  if (!user) redirect("/giris?next=/hesabim/siparisler");

  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, created_at, status, payment_method, payment_status, subtotal, shipping_total, order_items(name, quantity, unit_price)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black">Siparişlerim</h1>
      {error ? <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">Siparişleriniz yüklenemedi. Lütfen daha sonra tekrar deneyin.</p> :
        !orders?.length ? <div className="mt-7 rounded-2xl border border-dashed border-slate-300 py-16 text-center"><p className="font-bold">Henüz siparişiniz bulunmuyor</p><Link href="/urunler" className="mt-3 inline-block text-sm font-bold text-red-600">Ürünlere göz atın</Link></div> :
          <div className="mt-6 space-y-4">{orders.map(order => (
            <article key={order.id} className="rounded-2xl border border-slate-200 p-5">
              <div className="flex flex-wrap justify-between gap-3">
                <div><h2 className="font-black">Sipariş #{order.id}</h2><p className="mt-1 text-xs text-slate-500">{new Date(order.created_at).toLocaleString("tr-TR")}</p></div>
                <div className="text-right"><p className="font-bold">{order.status}</p><p className="mt-1 text-xs text-slate-500">EFT · {order.payment_status}</p></div>
              </div>
              <ul className="mt-4 space-y-1 border-t border-slate-100 pt-4 text-sm text-slate-600">
                {order.order_items.map((item, index) => <li key={`${order.id}-${index}`}>{item.name} × {item.quantity} — {formatPrice(Number(item.unit_price) * item.quantity)}</li>)}
              </ul>
              <p className="mt-4 text-right text-lg font-black">{formatPrice(Number(order.subtotal) + Number(order.shipping_total))}</p>
            </article>
          ))}</div>}
    </div>
  );
}
