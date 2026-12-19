export type Product = {
  id: number;
  name: string;
  slug: string;
  brand: "Arora" | "Honda" | "Yamaha" | "TVS" | "Bajaj";
  category: string;
  price: number;
  oldPrice?: number;
  stock: number;
  image: string;
  description: string;
};

export const products: Product[] = [
  { id: 1, name: "Arora Beatrix Ön Fren Balatası", slug: "arora-beatrix-on-fren-balatasi", brand: "Arora", category: "Fren Sistemi", price: 485, oldPrice: 560, stock: 18, image: "/images/parts/brake-pad.svg", description: "Arora Beatrix ve benzeri modeller için güvenilir ön fren balatası." },
  { id: 2, name: "Honda PCX 125 Air Filtre", slug: "honda-pcx-125-air-filtre", brand: "Honda", category: "Filtreler", price: 720, stock: 24, image: "/images/parts/filter.svg", description: "Honda PCX 125 motor performansı için hava filtresi." },
  { id: 3, name: "Yamaha NMAX 125 Arka Amortisör", slug: "yamaha-nmax-125-arka-amortisor", brand: "Yamaha", category: "Süspansiyon", price: 2450, oldPrice: 2690, stock: 7, image: "/images/parts/shock.svg", description: "Yamaha NMAX 125 uyumlu çiftli arka amortisör seti." },
  { id: 4, name: "TVS Apache RTR 200 Yağ Filtresi", slug: "tvs-apache-rtr-200-yag-filtresi", brand: "TVS", category: "Filtreler", price: 390, stock: 31, image: "/images/parts/filter.svg", description: "Apache RTR 200 serisi için orijinal uyumlu yağ filtresi." },
  { id: 5, name: "Bajaj Pulsar NS200 Zincir Dişli Seti", slug: "bajaj-pulsar-ns200-zincir-disli-seti", brand: "Bajaj", category: "Aktarma", price: 1890, stock: 12, image: "/images/parts/chain.svg", description: "Pulsar NS200 için dayanaklı zincir ve dişli seti." },
  { id: 6, name: "Arora Zonguldak 150 Akü", slug: "arora-zonguldak-150-aku", brand: "Arora", category: "Elektrik", price: 1680, oldPrice: 1850, stock: 9, image: "/images/parts/battery.svg", description: "Bakım gerektirmeyen 12V motosiklet aküsü." },
  { id: 7, name: "Honda ACTIVA V Kayışı", slug: "honda-activa-v-kayisi", brand: "Honda", category: "Aktarma", price: 945, stock: 15, image: "/images/parts/belt.svg", description: "ACTIVA V için güç aktarım kayışı." },
  { id: 8, name: "Yamaha MT-25 Ön Fren Diski", slug: "yamaha-mt25-on-fren-diski", brand: "Yamaha", category: "Fren Sistemi", price: 2250, stock: 6, image: "/images/parts/disc.svg", description: "MT-25 serisi için yüksek dayanımlı ön fren diski." },
];

export const categories = ["Fren Sistemi", "Filtreler", "Süspansiyon", "Aktarma", "Elektrik"];
