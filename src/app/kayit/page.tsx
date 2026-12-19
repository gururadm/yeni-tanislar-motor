"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const [message, setMessage] = useState("");

  async function register(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    if (!supabase) { setMessage("Supabase bağlantısı henüz yapılandırılmamış."); return; }
    const { error } = await supabase.auth.signUp({ email: String(form.get("email")), password: String(form.get("password")), options: { data: { full_name: String(form.get("name")) } } });
    setMessage(error ? "Kayıt oluşturulamadı." : "Kayıt başarılı. E-postanızı doğruladıktan sonra giriş yapabilirsiniz.");
  }

  return <div className="mx-auto max-w-md px-4 py-14"><div className="rounded-2xl border border-slate-200 p-6 shadow-sm"><h1 className="text-2xl font-black">Yeni Hesap Oluştur</h1><form onSubmit={register} className="mt-5 space-y-3"><input required name="name" placeholder="Ad Soyad" className="h-12 w-full rounded-xl border border-slate-300 px-4" /><input required name="email" type="email" placeholder="E-posta" className="h-12 w-full rounded-xl border border-slate-300 px-4" /><input required name="password" type="password" minLength={6} placeholder="Şifre (en az 6 karakter)" className="h-12 w-full rounded-xl border border-slate-300 px-4" /><button className="h-12 w-full rounded-xl bg-red-600 font-bold text-white">Hesap Oluştur</button></form>{message && <p className="mt-3 text-sm text-slate-600">{message}</p>}<p className="mt-5 text-center text-sm">Zaten hesabınız var mı? <Link href="/giris" className="font-bold text-red-600">Giriş yapın</Link></p></div></div>;
}
