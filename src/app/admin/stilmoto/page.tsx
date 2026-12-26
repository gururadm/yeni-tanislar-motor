import { redirect } from "next/navigation";
import StilmotoManager from "./stilmoto-manager";
import { createSupabaseServerClient, getAuthenticatedUser, isAdmin } from "@/lib/supabase/server";

export default async function StilmotoAdminPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <main className="mx-auto max-w-5xl px-4 py-10">Supabase bağlantı ayarları yapılmamış.</main>;
  const user = await getAuthenticatedUser(supabase);
  if (!user) redirect("/giris?next=/admin/stilmoto");
  let admin = false;
  try { admin = await isAdmin(supabase, user.id); } catch { return <main className="mx-auto max-w-5xl px-4 py-10">Yönetici yetkisi doğrulanamadı.</main>; }
  if (!admin) redirect("/");
  return <StilmotoManager />;
}
