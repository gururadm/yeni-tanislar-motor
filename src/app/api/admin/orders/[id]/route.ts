import { createSupabaseServerClient, getAuthenticatedUser, isAdmin } from "@/lib/supabase/server";

const allowedStatuses = ["Yeni", "Hazırlanıyor", "Kargoda", "Tamamlandı", "İptal Edildi"];
const allowedPaymentStatuses = ["Bekliyor", "Onaylandı", "Reddedildi"];

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createSupabaseServerClient(true);
  if (!supabase) return Response.json({ error: "Supabase bağlantısı yapılandırılmamış." }, { status: 503 });

  const user = await getAuthenticatedUser(supabase);
  if (!user) return Response.json({ error: "Oturum açmanız gerekiyor." }, { status: 401 });

  try {
    if (!(await isAdmin(supabase, user.id))) {
      return Response.json({ error: "Bu işlem için yönetici yetkisi gerekiyor." }, { status: 403 });
    }
  } catch {
    return Response.json({ error: "Yönetici yetkisi doğrulanamadı." }, { status: 500 });
  }

  const { id } = await params;
  if (!/^[1-9]\d{0,17}$/.test(id)) return Response.json({ error: "Sipariş numarası geçersiz." }, { status: 400 });

  let body: { status?: unknown; payment_status?: unknown };
  try {
    body = await request.json() as { status?: unknown; payment_status?: unknown };
  } catch {
    return Response.json({ error: "İstek bilgileri okunamadı." }, { status: 400 });
  }
  if (
    typeof body.status !== "string" ||
    !allowedStatuses.includes(body.status) ||
    typeof body.payment_status !== "string" ||
    !allowedPaymentStatuses.includes(body.payment_status)
  ) {
    return Response.json({ error: "Sipariş veya ödeme durumu geçersiz." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("orders")
    .update({ status: body.status, payment_status: body.payment_status })
    .eq("id", id)
    .select("id, status, payment_status")
    .maybeSingle();

  if (error) {
    console.error("Could not update order status:", error.code);
    if (error.code === "P0001" || error.code === "23514") {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return Response.json({ error: "Sipariş durumu güncellenemedi." }, { status: 500 });
  }
  if (!data) return Response.json({ error: "Sipariş bulunamadı." }, { status: 404 });
  return Response.json({ order: data });
}
