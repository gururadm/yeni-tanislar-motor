import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-lg font-black text-white">YENİ TANİŞLAR MOTOR</p>
          <p className="mt-3 max-w-sm text-sm leading-6">Motosiklet yedek parçada güvenilir ürünler ve hızlı destek.</p>
        </div>
        <div>
          <p className="mb-3 font-bold text-white">Kurumsal</p>
          <div className="grid gap-2 text-sm"><Link href="/urunler">Ürünler</Link><Link href="/sepet">Sepetim</Link><Link href="/hesabim/siparisler">Siparişlerim</Link></div>
        </div>
        <div>
          <p className="mb-3 font-bold text-white">İletişim</p>
          <a href="https://wa.me/905300994033" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm"><MessageCircle size={17} className="text-emerald-400" /> WhatsApp: 0530 099 40 33</a>
          <a href="tel:+905300994033" className="mt-3 flex items-center gap-2 text-sm"><Phone size={17} /> Telefonla ara</a>
        </div>
      </div>
      <div className="border-t border-slate-800 px-4 py-5 text-center text-xs text-slate-500">© 2026 Yeni Tanışlar Motor. Tüm hakları saklıdır.</div>
    </footer>
  );
}
