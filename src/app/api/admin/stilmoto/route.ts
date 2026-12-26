import {
  createSupabaseServerClient,
  getAuthenticatedUser,
  isAdmin,
} from "@/lib/supabase/server";

type JsonObject = Record<string, unknown>;

async function getAdminSupabase() {
  const supabase = await createSupabaseServerClient(true);

  if (!supabase) {
    return { error: Response.json({ error: "Supabase bağlantısı yapılandırılmamış." }, { status: 503 }) };
  }

  const user = await getAuthenticatedUser(supabase);
  if (!user) {
    return { error: Response.json({ error: "Oturum açmanız gerekiyor." }, { status: 401 }) };
  }

  try {
    if (!(await isAdmin(supabase, user.id))) {
      return { error: Response.json({ error: "Yönetici yetkisi gerekiyor." }, { status: 403 }) };
    }
  } catch {
    return { error: Response.json({ error: "Yönetici yetkisi doğrulanamadı." }, { status: 500 }) };
  }

  return { supabase };
}

function asText(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

function parseMoney(value: unknown): number | null {
  const raw = asText(value);
  if (!raw) return null;
  let normalized = raw.replace(/[^0-9,.\-]/g, "");
  if (!normalized) return null;

  if (normalized.includes(",") && normalized.includes(".")) {
    normalized = normalized.replace(/\./g, "").replace(",", ".");
  } else if (normalized.includes(",")) {
    normalized = normalized.replace(",", ".");
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function readAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const pattern = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(tag))) {
    attrs[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return attrs;
}

function readMeta(html: string): Record<string, string> {
  const values: Record<string, string> = {};
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = readAttributes(match[0]);
    const key = (attrs.property || attrs.name || attrs.itemprop || "").toLowerCase();
    if (key && attrs.content) values[key] = attrs.content;
  }
  return values;
}

function findProduct(value: unknown): JsonObject | null {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findProduct(item);
      if (found) return found;
    }
    return null;
  }

  if (!value || typeof value !== "object") return null;
  const object = value as JsonObject;
  const type = object["@type"];
  if (type === "Product" || (Array.isArray(type) && type.includes("Product"))) return object;

  if (object["@graph"]) {
    const found = findProduct(object["@graph"]);
    if (found) return found;
  }

  for (const child of Object.values(object)) {
    if (child && typeof child === "object") {
      const found = findProduct(child);
      if (found) return found;
    }
  }
  return null;
}

function firstOffer(product: JsonObject | null): JsonObject | null {
  if (!product) return null;
  const offers = product.offers;
  if (Array.isArray(offers)) {
    return offers.find((item) => item && typeof item === "object") as JsonObject | undefined ?? null;
  }
  return offers && typeof offers === "object" ? offers as JsonObject : null;
}

function firstImage(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return firstImage(value[0]);
  if (value && typeof value === "object") {
    const image = value as JsonObject;
    return asText(image.url) || asText(image.contentUrl);
  }
  return null;
}

function extractJsonLd(html: string): JsonObject | null {
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed: unknown = JSON.parse(match[1].trim());
      const product = findProduct(parsed);
      if (product) return product;
    } catch {
      // Ignore malformed structured data and continue with public meta tags.
    }
  }
  return null;
}

// Import one publicly accessible product page. No login cookies or member session are sent.
async function readPublicProduct(url: string) {
  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
    headers: {
      Accept: "text/html,application/xhtml+xml",
      "User-Agent": "YeniTanislarMotorCatalogBot/1.0 (public product metadata import)",
    },
  });

  if (!response.ok) throw new Error(`Stilmoto sayfası HTTP ${response.status} döndürdü.`);
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) throw new Error("Stilmoto yanıtı HTML ürün sayfası değil.");

  const html = await response.text();
  if (html.length > 2_000_000) throw new Error("Ürün sayfası beklenenden büyük.");

  const meta = readMeta(html);
  const product = extractJsonLd(html);
  const offer = firstOffer(product);

  const name =
    asText(product?.name) ||
    meta["og:title"] ||
    meta["twitter:title"] ||
    (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").replace(/<[^>]+>/g, "").trim();

  const description =
    asText(product?.description) ||
    meta["og:description"] ||
    meta.description ||
    null;

  const rawImage = firstImage(product?.image) || meta["og:image"] || meta["twitter:image"] || null;
  let imageUrl: string | null = null;
  if (rawImage) {
    try {
      const parsedImage = new URL(rawImage, url);
      if (parsedImage.protocol === "https:") imageUrl = parsedImage.toString();
    } catch {
      imageUrl = null;
    }
  }

  const publicPrice =
    parseMoney(offer?.price) ??
    parseMoney(meta["product:price:amount"]) ??
    parseMoney(meta["og:price:amount"]);

  const oldPrice =
    parseMoney(meta["product:price:original"]) ??
    parseMoney(meta["product:original_price"]);

  const brandValue = product?.brand;
  const brand = typeof brandValue === "object" && brandValue !== null
    ? asText((brandValue as JsonObject).name)
    : asText(brandValue);

  const availability = asText(offer?.availability);
  const stockStatus = availability
    ? availability.split("/").pop()?.toLowerCase() ?? availability
    : meta["product:availability"] || null;

  const productCode = asText(product?.sku) || asText(product?.mpn) || meta["product:retailer_item_id"] || null;
  const category = asText(product?.category);

  if (!name && publicPrice === null && !imageUrl) {
    throw new Error("Sayfadan ürün bilgisi okunamadı; ürün kaydı oluşturulmadı.");
  }

  return {
    ...(name ? { name } : {}),
    ...(description ? { description } : {}),
    ...(imageUrl ? { image_url: imageUrl } : {}),
    ...(productCode ? { product_code: productCode } : {}),
    ...(brand ? { brand } : {}),
    ...(category ? { category } : {}),
    ...(stockStatus ? { stock_status: stockStatus } : {}),
    ...(publicPrice !== null ? { price: publicPrice, public_price: publicPrice } : {}),
    ...(oldPrice !== null ? { old_price: oldPrice } : {}),
    last_checked_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}


function parseCsv(text: string): Record<string, string>[] {
  const lines: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' && quoted && text[i + 1] === '"') { cell += '"'; i++; }
    else if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) { row.push(cell); cell = ""; }
    else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); if (row.some(v => v.trim())) lines.push(row);
      row = []; cell = "";
    } else cell += ch;
  }
  row.push(cell); if (row.some(v => v.trim())) lines.push(row);
  const headers = (lines.shift() || []).map(v => v.trim().toLocaleLowerCase("tr-TR"));
  return lines.map(values => Object.fromEntries(headers.map((h, i) => [h, values[i] || ""])));
}
function normalizeFeedRows(content: string, format: string): Record<string, unknown>[] {
  let rows: Record<string, unknown>[] = [];
  if (format === "json") {
    const parsed = JSON.parse(content);
    rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed.products) ? parsed.products : Array.isArray(parsed.items) ? parsed.items : [];
  } else if (format === "csv" || format === "txt") rows = parseCsv(content);
  else {
    const blocks = [...content.matchAll(/<(?:product|item)\b[^>]*>([\s\S]*?)<\/(?:product|item)>/gi)];
    rows = blocks.map(match => Object.fromEntries([...match[1].matchAll(/<([\w:-]+)[^>]*>([\s\S]*?)<\/\1>/g)].map(m => [m[1].toLocaleLowerCase("tr-TR"), m[2].replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, "").trim()])));
  }
  return rows;
}
function pick(row: Record<string, unknown>, names: string[]): unknown {
  const normalized = Object.fromEntries(Object.entries(row).map(([k, v]) => [k.toLocaleLowerCase("tr-TR").replace(/[ _-]/g, ""), v]));
  for (const name of names) {
    const value = normalized[name.toLocaleLowerCase("tr-TR").replace(/[ _-]/g, "")];
    if (value !== undefined && value !== null && String(value).trim()) return value;
  }
  return null;
}

export async function GET() {
  const result = await getAdminSupabase();
  if (result.error) return result.error;

  const { data, error, count } = await result.supabase
    .from("stilmoto_products")
    .select("id, name, url, price, old_price, public_price, member_price, discount_percent, product_code, description, image_url, stock_status, brand, category, last_checked_at, updated_at, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Stilmoto products list error:", error.code);
    return Response.json({ error: "Ürünler listelenemedi." }, { status: 500 });
  }

  return Response.json({ success: true, products: data, total: count ?? data.length });
}

export async function POST(request: Request) {
  const result = await getAdminSupabase();
  if (result.error) return result.error;

  let body: { url?: unknown; action?: unknown; sitemapUrl?: unknown; content?: unknown; format?: unknown };
  try { body = await request.json(); }
  catch { return Response.json({ error: "Geçersiz JSON verisi." }, { status: 400 }); }


  if (body.action === "feed-import") {
    if (typeof body.content !== "string" || body.content.length > 8_000_000) {
      return Response.json({ error: "Dosya boş veya 8 MB sınırını aşıyor." }, { status: 400 });
    }
    const format = typeof body.format === "string" ? body.format : "xml";
    try {
      const sourceRows = normalizeFeedRows(body.content, format);
      if (!sourceRows.length) throw new Error("Dosyada ürün satırı bulunamadı.");
      const rows = sourceRows.flatMap((item) => {
        const rawUrl = asText(pick(item, ["url","link","producturl","product_url"]));
        if (!rawUrl) return [];
        let parsed: URL;
        try { parsed = new URL(rawUrl); } catch { return []; }
        if (parsed.protocol !== "https:" || !["stilmoto.com","www.stilmoto.com"].includes(parsed.hostname.toLowerCase())) return [];
        const name = asText(pick(item, ["name","title","productname","product_name","urunadi","ürün adı"]));
        const member = parseMoney(pick(item, ["memberprice","member_price","uye_fiyati","üye fiyatı","discountprice","specialprice"]));
        const publicPrice = parseMoney(pick(item, ["publicprice","public_price","normalprice","price","fiyat","saleprice"]));
        const image = asText(pick(item, ["image","imageurl","image_url","picture","gorsel","görsel","resim"]));
        const safeImage = (() => { try { const u = new URL(image || ""); return u.protocol === "https:" ? u.toString() : null; } catch { return null; } })();
        const oldPrice = parseMoney(pick(item, ["oldprice","old_price","listprice","originalprice"]));
        const code = asText(pick(item, ["sku","code","productcode","product_code","stok_kodu","barkod"]));
        const description = asText(pick(item, ["description","desc","aciklama","açıklama"]));
        const brand = asText(pick(item, ["brand","marka"]));
        const category = asText(pick(item, ["category","kategori"]));
        const now = new Date().toISOString();
        return [{
          url: parsed.toString(), ...(name ? { name } : {}), ...(safeImage ? { image_url: safeImage } : {}),
          ...(member !== null ? { member_price: member, price: member } : {}),
          ...(publicPrice !== null ? { public_price: publicPrice } : {}),
          ...(oldPrice !== null ? { old_price: oldPrice } : {}),
          ...(member !== null && publicPrice && publicPrice > 0 ? { discount_percent: Math.round((1 - member / publicPrice) * 10000) / 100 } : {}),
          ...(code ? { product_code: code } : {}), ...(description ? { description } : {}),
          ...(brand ? { brand } : {}), ...(category ? { category } : {}),
          last_checked_at: now, updated_at: now
        }];
      });
      if (!rows.length) throw new Error("Stilmoto alan adına ait ürün URL'si bulunan satır yok. Dosyada ürün linki alanı gerekli.");
      let imported = 0;
      for (let i = 0; i < rows.length; i += 200) {
        const { data, error } = await result.supabase.from("stilmoto_products").upsert(rows.slice(i, i + 200), { onConflict: "url" }).select("id");
        if (error) throw new Error("Ürünler veritabanına kaydedilemedi.");
        imported += data?.length ?? 0;
      }
      return Response.json({ success: true, imported, skipped: sourceRows.length - rows.length });
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : "Ürün dosyası işlenemedi." }, { status: 400 });
    }
  }

  if (body.action === "sitemap-info") {
    try {
      const response = await fetch("https://www.stilmoto.com/sitemap.xml", {
        cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000),
        headers: { Accept: "application/xml,text/xml" },
      });
      if (!response.ok) throw new Error(`Site haritası HTTP ${response.status} döndürdü.`);
      const xml = await response.text();
      if (xml.length > 2_000_000) throw new Error("Site haritası beklenenden büyük.");
      const sitemaps = [...xml.matchAll(/<loc>\s*(https:\/\/www\.stilmoto\.com\/sitemap\/products\/\d+\.xml)\s*<\/loc>/gi)].map((m) => m[1]);
      if (!sitemaps.length) throw new Error("Ürün site haritası bulunamadı.");
      return Response.json({ success: true, sitemaps });
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : "Site haritası okunamadı." }, { status: 502 });
    }
  }

  if (body.action === "sitemap-import") {
    if (typeof body.sitemapUrl !== "string" || body.sitemapUrl.length > 500) return Response.json({ error: "Geçerli site haritası adresi gerekli." }, { status: 400 });
    let sitemapUrl: URL;
    try { sitemapUrl = new URL(body.sitemapUrl); }
    catch { return Response.json({ error: "Site haritası adresi geçersiz." }, { status: 400 }); }
    if (sitemapUrl.protocol !== "https:" || sitemapUrl.hostname !== "www.stilmoto.com" || !/^\/sitemap\/products\/\d+\.xml$/.test(sitemapUrl.pathname)) {
      return Response.json({ error: "Yalnızca Stilmoto ürün site haritaları kabul edilir." }, { status: 400 });
    }
    try {
      const response = await fetch(sitemapUrl.toString(), {
        cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20000),
        headers: { Accept: "application/xml,text/xml" },
      });
      if (!response.ok) throw new Error(`Ürün site haritası HTTP ${response.status} döndürdü.`);
      const xml = await response.text();
      if (xml.length > 5_000_000) throw new Error("Ürün site haritası beklenenden büyük.");
      const now = new Date().toISOString();
      const rows = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/gi)].flatMap((entry) => {
        const loc = entry[1].match(/<loc>\s*([^<]+)\s*<\/loc>/i)?.[1]?.trim();
        if (!loc) return [];
        let parsed: URL;
        try { parsed = new URL(loc); } catch { return []; }
        if (parsed.protocol !== "https:" || parsed.hostname !== "www.stilmoto.com") return [];
        const slug = decodeURIComponent(parsed.pathname.split("/").filter(Boolean).pop() || "");
        const code = slug.match(/-(\d+)$/)?.[1] || null;
        const name = slug.replace(/-\d+$/, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim()
          .replace(/(^|\s)([a-zçğıöşü])/g, (_all, gap: string, letter: string) => gap + letter.toLocaleUpperCase("tr-TR"));
        return [{ url: parsed.toString().replace(/\/$/, ""), name: name || slug, ...(code ? { product_code: code } : {}), last_checked_at: now, updated_at: now }];
      });
      let inserted = 0;
      for (let offset = 0; offset < rows.length; offset += 200) {
        const { data, error } = await result.supabase.from("stilmoto_products")
          .upsert(rows.slice(offset, offset + 200), { onConflict: "url", ignoreDuplicates: true }).select("id");
        if (error) throw new Error("Ürün kayıtları veritabanına yazılamadı.");
        inserted += data?.length ?? 0;
      }
      return Response.json({ success: true, discovered: rows.length, inserted, existing: rows.length - inserted });
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : "Ürün site haritası aktarılamadı." }, { status: 502 });
    }
  }

  if (typeof body.url !== "string" || body.url.length > 2048) {
    return Response.json({ error: "Geçerli ürün linki girin." }, { status: 400 });
  }

  let productUrl: URL;
  try {
    productUrl = new URL(body.url);
  } catch {
    return Response.json({ error: "Ürün linki geçersiz." }, { status: 400 });
  }

  if (
    productUrl.protocol !== "https:" ||
    !["stilmoto.com", "www.stilmoto.com"].includes(productUrl.hostname.toLowerCase()) ||
    productUrl.username ||
    productUrl.password
  ) {
    return Response.json({ error: "Sadece güvenli Stilmoto ürün linkleri kabul edilir." }, { status: 400 });
  }

  productUrl.hash = "";
  productUrl.search = "";
  const url = productUrl.toString().replace(/\/$/, "");

  let productData: Awaited<ReturnType<typeof readPublicProduct>>;
  try {
    productData = await readPublicProduct(url);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Ürün sayfası okunamadı.";
    return Response.json({ error: message }, { status: 502 });
  }

  const { data, error } = await result.supabase
    .from("stilmoto_products")
    .upsert({ url, ...productData }, { onConflict: "url" })
    .select("id, name, url, price, old_price, public_price, product_code, image_url, stock_status, last_checked_at, updated_at")
    .single();

  if (error) {
    console.error("Stilmoto product upsert error:", error.code);
    return Response.json({ error: "Ürün veritabanına kaydedilemedi." }, { status: 500 });
  }

  return Response.json({
    success: true,
    message: "Herkese açık ürün bilgileri kaydedildi. Üye fiyatı otomatik alınmadı.",
    product: data,
  });
}
