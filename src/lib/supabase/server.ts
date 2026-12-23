import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createSupabaseServerClient(writableCookies = false) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const cookieStore = await cookies();
  const cookieMethods: CookieMethodsServer = {
    getAll() {
      return cookieStore.getAll();
    },
  };
  if (writableCookies) {
    cookieMethods.setAll = (cookiesToSet) => {
      cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
    };
  }

  return createServerClient(url, key, { cookies: cookieMethods });
}

export async function getAuthenticatedUser(client: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>) {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  return data.user;
}

export async function isAdmin(
  client: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  userId: string,
) {
  const { data, error } = await client
    .from("profiles")
    .select("id, role")
    .eq("id", userId)
    .maybeSingle();

  console.log("ADMIN DEBUG:", {
    userId,
    profile: data,
    error: error?.message,
    errorCode: error?.code,
  });

  if (error) {
    throw new Error("Admin rolü doğrulanamadı: " + error.message);
  }

  return data?.role === "admin";
}
