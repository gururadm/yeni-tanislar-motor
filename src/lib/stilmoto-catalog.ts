import "server-only";

import { createClient } from "@supabase/supabase-js";

export type StilmotoCatalogItem = {
  id: number;
  name: string | null;
  url: string;
  public_price: number | null;
  price: number | null;
  image_url: string | null;
  product_code: string | null;
  stock_status: string | null;
  brand: string | null;
  category: string | null;
  description: string | null;
};

export async function getStilmotoCatalog(): Promise<StilmotoCatalogItem[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return [];

  try {
    const supabase = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await supabase
      .from("stilmoto_products")
      .select("id,name,url,public_price,price,image_url,product_code,stock_status,brand,category,description")
      .order("updated_at", { ascending: false })
      .limit(500);

    if (error) {
      console.error("Stilmoto catalog read failed:", error.code);
      return [];
    }
    return (data ?? []) as StilmotoCatalogItem[];
  } catch (error) {
    console.error("Stilmoto catalog unavailable:", error instanceof Error ? error.message : "unknown error");
    return [];
  }
}
