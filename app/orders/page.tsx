"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabase";

const orderStatusStyle: Record<string, { label: string; cls: string }> = {
  pending_designer_review: { label: "Menunggu Designer", cls: "badge-orange" },
  accepted:                { label: "Diterima",          cls: "badge-blue" },
  waiting_for_payment:     { label: "Bayar Sekarang",    cls: "badge-orange" },
  in_progress:             { label: "Dikerjakan",        cls: "badge-blue" },
  submitted:               { label: "Menunggu Review",   cls: "badge-orange" },
  revision_requested:      { label: "Revisi",            cls: "badge-red" },
  approved:                { label: "Disetujui",         cls: "badge-green" },
  completed:               { label: "Selesai",           cls: "badge-green" },
  cancelled:               { label: "Dibatalkan",        cls: "badge-red" },
  rejected:                { label: "Ditolak",           cls: "badge-red" },
};

interface Order {
  id: string; status: string; agreed_price?: number; created_at: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  brief_snapshot?: any; service_snapshot?: any;
}

export default function OrdersPage() {
  const [userName, setUserName] = useState("...");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
      if (profile) setUserName(profile.full_name || "Pengguna");

      const { data } = await supabase
        .from("orders")
        .select("id,status,agreed_price,created_at,brief_snapshot,service_snapshot")
        .eq("client_id", user.id)
        .order("created_at", { ascending: false });

      if (data) setOrders(data as Order[]);
      setLoading(false);
    };
    fetchOrders();
  }, []);

  return (
    <div className="dash-layout">
      <Sidebar role="client" userName={userName} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <Link href="/dashboard" style={{ fontSize: 13, color: "var(--muted)", textDecoration: "none" }}>Dashboard</Link>
              <span style={{ color: "var(--muted)" }}>/</span>
              <span style={{ fontSize: 13, color: "var(--dark)" }}>Pesanan Saya</span>
            </div>
            <h1 className="dash-title">Pesanan Saya</h1>
            <p className="dash-subtitle">Seluruh pesanan yang telah kamu buat.</p>
          </div>
        </div>

        <div className="card">
          {loading ? (
            <div style={{ padding: "20px", textAlign: "center", color: "var(--muted)" }}>Memuat pesanan...</div>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🛒</div>
              <div className="empty-state-title">Belum ada pesanan</div>
              <div className="empty-state-desc">Pesanan akan muncul setelah kamu memilih designer dari rekomendasi AI.</div>
              <Link href="/recommendation" className="btn-sm btn-sm-primary" style={{ marginTop: 16, display: "inline-block" }}>Cari Designer</Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {orders.map((order) => {
                const s = orderStatusStyle[order.status] ?? { label: order.status, cls: "badge-blue" };
                const needsPayment = order.status === "waiting_for_payment";
                return (
                  <Link key={order.id} href={`/orders/${order.id}`} className="list-item" style={{ flexDirection: "column", alignItems: "flex-start", gap: 8, textDecoration: "none", color: "inherit", padding: "16px", border: "1px solid #f1f5f9", borderRadius: "8px" }}>
                    <div style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "space-between" }}>
                      <div className="list-item-info">
                        <div className="list-item-title" style={{ fontSize: "16px", marginBottom: "4px" }}>
                          {order.brief_snapshot?.title || order.service_snapshot?.service_name || "Pesanan"}
                        </div>
                        <div className="list-item-sub" style={{ fontSize: "13px" }}>
                          {order.agreed_price ? `Rp ${order.agreed_price.toLocaleString()}` : "Harga belum disepakati"} &bull;{" "}
                          {new Date(order.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className={`badge ${s.cls}`}>{s.label}</span>
                        {needsPayment && (
                          <Link href={`/orders/${order.id}`} className="btn-sm btn-sm-primary" style={{ fontSize: 12 }} onClick={e => e.stopPropagation()}>
                            💳 Bayar
                          </Link>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
