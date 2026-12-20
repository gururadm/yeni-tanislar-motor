"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getSafeAuthReturnPath, withAuthReturnPath } from "@/lib/auth-redirect";

export default function LoginPage() {
  const [message, setMessage] = useState("");

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    if (!supabase) { setMessage("Supabase bağlantısı henüz yapılandırılmamış."); return; }
    const { error } = await supabase.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
    if (error) {
      setMessage("Giriş bilgileri doğrulanamadı.");
      return;
    }
    const next = getSafeAuthReturnPath(new URLSearchParams(window.location.search).get("next"));
    window.location.assign(next ?? "/hesabim/siparisler");
  }

  return <div className="mx-auto max-w-md px-4 py-14"><div className="rounded-2xl border border-slate-200 p-6 shadow-sm"><h1 className="text-2xl font-black">Giriş Yap</h1><form onSubmit={login} className="mt-5 space-y-3"><input required name="email" type="email" placeholder="E-posta" className="h-12 w-full rounded-xl border border-slate-300 px-4" /><input required name="password" type="password" placeholder="Şifre" className="h-12 w-full rounded-xl border border-slate-300 px-4" /><button className="h-12 w-full rounded-xl bg-red-600 font-bold text-white">Giriş Yap</button></form>{message && <p className="mt-3 text-sm text-slate-600">{message}</p>}<p className="mt-5 text-center text-sm">Hesabınız yok mu? <Link href="/kayit" onClick={event => {
    const next = getSafeAuthReturnPath(new URLSearchParams(window.location.search).get("next"));
    if (next) {
      event.preventDefault();
      window.location.assign(withAuthReturnPath("/kayit", next));
    }
  }} className="font-bold text-red-600">Kayıt olun</Link></p></div></div>;
}
