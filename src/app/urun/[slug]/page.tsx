import { Suspense } from "react";
import { ProductDetail } from "@/components/product-detail";

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-20">Ürün yükleniyor...</div>}>
      <ProductDetail params={params} />
    </Suspense>
  );
}
