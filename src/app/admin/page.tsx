import Link from "next/link";
import { Suspense } from "react";
import { Package, ShoppingBag } from "lucide-react";
import { redirect } from "next/navigation";
import { AdminOrders, type AdminOrder } from "@/components/admin-orders";
import { createSupabaseServerClient, getAuthenticatedUser, isAdmin } from "@/lib/supabase/server";

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10">Siparişler yükleniyor...</div>}>
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return <div className="mx-auto max-w-7xl px-4 py-10"><h1 className="text-3xl font-black">Yönetim Paneli</h1><p className="mt-4 text-slate-600">Supabase bağlantı ayarları yapılmamış.</p></div>;
  }

  const user = await getAuthenticatedUser(supabase);
  if (!user) redirect("/giris?next=/admin");

  let admin: boolean;
  try {
    admin = await isAdmin(supabase, user.id);
  } catch {
    return <div className="mx-auto max-w-7xl px-4 py-10"><p role="alert">Yönetici yetkisi doğrulanamadı.</p></div>;
  }
  if (!admin) redirect("/");

  const { data, error } = await supabase
    .from("orders")
    .select("id, created_at, customer_name, phone, city, address, subtotal, shipping_total, status, payment_method, payment_status, order_items(name, quantity, unit_price)")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <p className="text-sm font-bold text-red-600">YÖNETİM PANELİ</p>
      <h1 className="mt-1 text-3xl font-black">Siparişler</h1>
      <Link href="/admin/stilmoto" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white"> <Package size={17}/> Stilmoto ürün kataloğunu yönet</Link>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 p-5"><ShoppingBag className="text-red-600" /><p className="mt-4 text-sm text-slate-500">Siparişler</p><p className="mt-1 text-3xl font-black">{error ? "—" : data?.length ?? 0}</p></div>
        <div className="rounded-2xl border border-slate-200 p-5"><Package className="text-red-600" /><p className="mt-4 text-sm text-slate-500">Ürün kataloğu</p><p className="mt-1 text-sm font-bold">Stilmoto aktarımı</p></div>
      </div>
      {error ? <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">Siparişler yüklenemedi. Supabase migration ve RLS ayarlarını kontrol edin.</p> :
        <AdminOrders orders={(data ?? []) as AdminOrder[]} />}
    </div>
  );
}
