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

// Verified from publicly accessible Stilmoto product pages on 2026-12-26.
// These are public retail prices only; member prices and stock quantities are not imported.
const VERIFIED_PUBLIC_SEED: StilmotoCatalogItem[] = [
  {
    id: -101,
    name: "YBR 125 DİSK BALATA MT125 - CYGNUS RS RKS VRS 125",
    url: "https://www.stilmoto.com/ybr-125-disk-balata-2004-mt125-cygnus-rs-26055",
    public_price: 106,
    price: 106,
    image_url: "https://static.ticimax.cloud/7965/uploads/urunresimleri/buyuk/ybr-125-disk-balata-2004-mt125---cygnu-6b2dab.jpg",
    product_code: "50301",
    stock_status: null,
    brand: "Yamaha",
    category: "Fren Sistemi",
    description: "YBR 125, MT125, Cygnus RS, RKS ve VRS 125 uyumlu disk balata.",
  },
  {
    id: -102,
    name: "TVS JÜPİTER 125 MİTSUBOSHİ KAYIŞ",
    url: "https://www.stilmoto.com/tvs-jupiter-125-kayis-mitsuboshi--30888",
    public_price: 715.5,
    price: 715.5,
    image_url: "https://static.ticimax.cloud/7965/uploads/urunresimleri/buyuk/tvs-jupiter-125-kayis-mitsuboshi--5-534b.png",
    product_code: "TVSJPT12507",
    stock_status: null,
    brand: "TVS",
    category: "Aktarma",
    description: "TVS Jupiter 125 için Mitsuboshi aktarma kayışı.",
  },
  {
    id: -103,
    name: "HONDA ACTİVA FREN BALATA FJ (SPACY-BEAT- FİZY)",
    url: "https://www.stilmoto.com/activa-fren-balata-spacy-110-beat-fizy-125-s-25905",
    public_price: 190.8,
    price: 190.8,
    image_url: "https://static.ticimax.cloud/7965/uploads/urunresimleri/buyuk/activa-fren-balata-spacy-beat-fizy-mar-ba-ec0.png",
    product_code: "50324",
    stock_status: null,
    brand: "Honda",
    category: "Fren Sistemi",
    description: "Honda Activa, Spacy, Beat ve Fizy modelleri için fren balatası.",
  },
  {
    id: -104,
    name: "TVS APACHE ARKA BALATA WEGO-JÜPİTER-AN 125-RAİDER",
    url: "https://www.stilmoto.com/apache-arka-fren-balata-wego-jupiter-an-125-ask-30447",
    public_price: 265,
    price: 265,
    image_url: "https://static.ticimax.cloud/7965/uploads/urunresimleri/buyuk/apache-arka-fren-balata-wego-jupiter-a-d-9020.png",
    product_code: "57113",
    stock_status: null,
    brand: "TVS",
    category: "Fren Sistemi",
    description: "TVS Apache, Wego, Jupiter, AN 125 ve Raider uyumlu arka fren balatası.",
  },
];

export async function getStilmotoCatalog(): Promise<StilmotoCatalogItem[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return VERIFIED_PUBLIC_SEED;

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
      return VERIFIED_PUBLIC_SEED;
    }
    const databaseItems = (data ?? []) as StilmotoCatalogItem[];
    const knownUrls = new Set(databaseItems.map((item) => item.url));
    return [...databaseItems, ...VERIFIED_PUBLIC_SEED.filter((item) => !knownUrls.has(item.url))];
  } catch (error) {
    console.error("Stilmoto catalog unavailable:", error instanceof Error ? error.message : "unknown error");
    return VERIFIED_PUBLIC_SEED;
  }
}
