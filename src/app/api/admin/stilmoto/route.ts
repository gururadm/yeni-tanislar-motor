
import {
  createSupabaseServerClient,
  getAuthenticatedUser,
  isAdmin,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function getAdminSupabase() {
  const supabase = await createSupabaseServerClient(true);

  if (!supabase) {
    return {
      error: Response.json(
        { error: "Supabase bağlantısı yapılandırılmamış." },
        { status: 503 }
      ),
    };
  }

  const user = await getAuthenticatedUser(supabase);

  if (!user) {
    return {
      error: Response.json(
        { error: "Oturum açmanız gerekiyor." },
        { status: 401 }
      ),
    };
  }

  try {
    if (!(await isAdmin(supabase, user.id))) {
      return {
        error: Response.json(
          { error: "Yönetici yetkisi gerekiyor." },
          { status: 403 }
        ),
      };
    }
  } catch {
    return {
      error: Response.json(
        { error: "Yönetici yetkisi doğrulanamadı." },
        { status: 500 }
      ),
    };
  }

  return { supabase };
}

// Ürünleri listele
export async function GET() {
  const result = await getAdminSupabase();

  if (result.error) return result.error;

  const { data, error } = await result.supabase
    .from("stilmoto_products")
    .select("id, name, url, price, old_price, updated_at, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Stilmoto products list error:", error.code);
    return Response.json(
      { error: "Ürünler listelenemedi." },
      { status: 500 }
    );
  }

  return Response.json({
    success: true,
    products: data,
  });
}

// Yeni ürün ekle
export async function POST(request: Request) {
  const result = await getAdminSupabase();

  if (result.error) return result.error;

  let body: { url?: unknown };

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Geçersiz JSON verisi." },
      { status: 400 }
    );
  }

  if (typeof body.url !== "string" || body.url.length > 2048) {
    return Response.json(
      { error: "Geçerli ürün linki girin." },
      { status: 400 }
    );
  }

  let productUrl: URL;

  try {
    productUrl = new URL(body.url);
  } catch {
    return Response.json(
      { error: "Ürün linki geçersiz." },
      { status: 400 }
    );
  }

  if (
    productUrl.protocol !== "https:" ||
    !["stilmoto.com", "www.stilmoto.com"].includes(
      productUrl.hostname
    )
  ) {
    return Response.json(
      { error: "Sadece Stilmoto ürün linkleri kabul edilir." },
      { status: 400 }
    );
  }

  const url = productUrl.origin + productUrl.pathname;

  const { data, error } = await result.supabase
    .from("stilmoto_products")
    .upsert(
      { url },
      { onConflict: "url", ignoreDuplicates: true }
    )
    .select("id, name, url, price, old_price, updated_at")
    .maybeSingle();

  if (error) {
    console.error("Stilmoto product save error:", error.code);
    return Response.json(
      { error: "Ürün kaydedilemedi." },
      { status: 500 }
    );
  }

  if (!data) {
    return Response.json({
      success: true,
      message: "Bu ürün zaten kayıtlı.",
    });
  }

  return Response.json({
    success: true,
    message: "Ürün başarıyla kaydedildi.",
    product: data,
  });
}
