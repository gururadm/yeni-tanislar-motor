"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format-price";

type OrderItem = { name: string; quantity: number; unit_price: number };
export type AdminOrder = {
  id: number;
  created_at: string;
  customer_name: string;
  phone: string;
  city: string;
  address: string;
  subtotal: number;
  shipping_total: number;
  status: string;
  payment_method: string;
  payment_status: string;
  order_items: OrderItem[];
};

const statuses = ["Yeni", "Hazırlanıyor", "Kargoda", "Tamamlandı", "İptal Edildi"];

export function AdminOrders({ orders }: { orders: AdminOrder[] }) {
  const [currentOrders, setCurrentOrders] = useState(orders);
  const [selectedStatuses, setSelectedStatuses] = useState<Record<number, string>>({});
  const [selectedPaymentStatuses, setSelectedPaymentStatuses] = useState<Record<number, string>>({});
  const [message, setMessage] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);

  async function updateStatus(orderId: number) {
    setSavingId(orderId);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: selectedStatuses[orderId] ?? currentOrders.find(order => order.id === orderId)?.status,
          payment_status: selectedPaymentStatuses[orderId] ?? currentOrders.find(order => order.id === orderId)?.payment_status,
        }),
      });
      const result = await response.json() as { error?: string; order?: { id: number; status: string; payment_status: string } };
      if (!response.ok || !result.order) throw new Error(result.error ?? "Sipariş durumu güncellenemedi.");
      setCurrentOrders(existing => existing.map(order => order.id === orderId ? { ...order, status: result.order!.status, payment_status: result.order!.payment_status } : order));
      setSelectedStatuses(existing => ({ ...existing, [orderId]: result.order!.status }));
      setSelectedPaymentStatuses(existing => ({ ...existing, [orderId]: result.order!.payment_status }));
      setMessage(`Sipariş #${orderId} ve ödeme durumu güncellendi.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sipariş durumu güncellenemedi.");
    } finally {
      setSavingId(null);
    }
  }

  if (!currentOrders.length) return <p className="mt-5 rounded-xl bg-slate-50 p-5 text-sm text-slate-600">Henüz sipariş yok.</p>;

  return (
    <div className="mt-5 space-y-4">
      {message && <p role="status" className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{message}</p>}
      {currentOrders.map(order => (
        <article key={order.id} className="rounded-2xl border border-slate-200 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="font-black">Sipariş #{order.id}</h3>
              <p className="mt-1 text-xs text-slate-500">{new Date(order.created_at).toLocaleString("tr-TR")}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Sipariş durumu</p>
              <p className="font-bold">{order.status}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
            <div>
              <h4 className="text-sm font-bold">Müşteri ve teslimat</h4>
              <p className="mt-2 text-sm">{order.customer_name} · {order.phone}</p>
              <p className="mt-1 text-sm text-slate-600">{order.address}, {order.city}</p>
            </div>
            <div>
              <h4 className="text-sm font-bold">Ödeme</h4>
              <p className="mt-2 text-sm">Havale / EFT · {order.payment_status}</p>
              <p className="mt-1 text-lg font-black">{formatPrice(Number(order.subtotal) + Number(order.shipping_total))}</p>
            </div>
          </div>
          <div className="mt-4 border-t border-slate-100 pt-4">
            <h4 className="text-sm font-bold">Ürünler</h4>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              {order.order_items.map((item, index) => <li key={`${order.id}-${index}`}>{item.name} × {item.quantity} — {formatPrice(Number(item.unit_price) * item.quantity)}</li>)}
            </ul>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <label className="grid gap-1 text-xs text-slate-500">
              Sipariş durumu
              <select
              aria-label={`Sipariş #${order.id} durumu`}
              value={selectedStatuses[order.id] ?? order.status}
              onChange={event => setSelectedStatuses(existing => ({ ...existing, [order.id]: event.target.value }))}
              className="h-11 rounded-lg border border-slate-300 px-3 text-sm"
              >
                {statuses.map(status => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-xs text-slate-500">
              EFT ödeme
              <select
                aria-label={`Sipariş #${order.id} EFT ödeme durumu`}
                value={selectedPaymentStatuses[order.id] ?? order.payment_status}
                onChange={event => setSelectedPaymentStatuses(existing => ({ ...existing, [order.id]: event.target.value }))}
                className="h-11 rounded-lg border border-slate-300 px-3 text-sm"
              >
                {["Bekliyor", "Onaylandı", "Reddedildi"].map(status => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <button disabled={savingId === order.id} onClick={() => updateStatus(order.id)} className="mt-auto h-11 rounded-lg bg-slate-950 px-4 text-sm font-bold text-white disabled:opacity-50">
              {savingId === order.id ? "Kaydediliyor..." : "Durumu Kaydet"}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
