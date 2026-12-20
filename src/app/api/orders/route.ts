import { createSupabaseServerClient, getAuthenticatedUser } from "@/lib/supabase/server";

type OrderRequest = {
  customer_name?: unknown;
  phone?: unknown;
  city?: unknown;
  address?: unknown;
  payment_method?: unknown;
  items?: unknown;
};

function isNonEmptyString(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= maxLength;
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient(true);
  if (!supabase) return Response.json({ error: "Supabase bağlantısı yapılandırılmamış." }, { status: 503 });

  const user = await getAuthenticatedUser(supabase);
  if (!user) return Response.json({ error: "Sipariş vermek için giriş yapmalısınız." }, { status: 401 });

  let body: OrderRequest;
  try {
    body = await request.json() as OrderRequest;
  } catch {
    return Response.json({ error: "Sipariş bilgileri okunamadı." }, { status: 400 });
  }

  if (
    !isNonEmptyString(body.customer_name, 160) ||
    !isNonEmptyString(body.phone, 40) ||
    !isNonEmptyString(body.city, 100) ||
    !isNonEmptyString(body.address, 1000) ||
    body.payment_method !== "eft" ||
    !Array.isArray(body.items) ||
    body.items.length < 1 ||
    body.items.length > 50
  ) {
    return Response.json({ error: "Teslimat veya sipariş bilgileri geçersiz." }, { status: 400 });
  }

  const items = body.items.map((item) => {
    if (!item || typeof item !== "object") return null;
    const candidate = item as Record<string, unknown>;
    if (!Number.isSafeInteger(candidate.product_id) || !Number.isInteger(candidate.quantity)) return null;
    if ((candidate.product_id as number) < 1 || (candidate.quantity as number) < 1 || (candidate.quantity as number) > 99) return null;
    return { product_id: candidate.product_id, quantity: candidate.quantity };
  });
  if (items.some((item) => item === null)) {
    return Response.json({ error: "Sepette geçersiz ürün veya adet var." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("create_customer_order", {
    p_customer_name: body.customer_name.trim(),
    p_phone: body.phone.trim(),
    p_city: body.city.trim(),
    p_address: body.address.trim(),
    p_items: items,
    p_payment_method: "eft",
  });

  if (error) {
    if (error.code === "P0001") return Response.json({ error: error.message }, { status: 400 });
    console.error("Could not create customer order:", error.code);
    return Response.json({ error: "Sipariş kaydedilemedi. Lütfen tekrar deneyin." }, { status: 500 });
  }

  return Response.json({ orderId: data }, { status: 201 });
}
