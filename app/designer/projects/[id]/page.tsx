"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabase";

const statusStyle: Record<string, { label: string; cls: string }> = {
  active: { label: "Aktif", cls: "badge-blue" },
  review: { label: "Review", cls: "badge-orange" },
  completed: { label: "Selesai", cls: "badge-green" },
  accepted: { label: "Menunggu Pembayaran", cls: "badge-orange" },
  waiting_for_payment: { label: "Menunggu Pembayaran", cls: "badge-orange" },
  in_progress: { label: "Sedang Dikerjakan", cls: "badge-blue" },
  submitted: { label: "Menunggu Review", cls: "badge-orange" },
  revision_requested: { label: "Revisi", cls: "badge-red" },
  approved: { label: "Selesai", cls: "badge-green" },
  paid: { label: "Dibayar (Mulai)", cls: "badge-blue" },
};

export default function DesignerProjectDetail() {
  const { id } = useParams() as { id: string };
  const [userName, setUserName] = useState("...");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // eslint-disable-next-with-any
  const [order, setOrder] = useState<any>(null);
  const [project, setProject] = useState<any>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
      if (profile) setUserName(profile.full_name);

      let orderData = null;
      let projectData = null;

      // 1. Coba cari berdasarkan order ID
      const { data: orderById } = await supabase.from("orders").select("*, client:profiles!client_id(full_name)").eq("id", id).single();
      
      if (orderById) {
        orderData = orderById;
        // Cari proyek yang terkait dengan order ini
        const { data: projByOrderId } = await supabase.from("projects").select("*").eq("order_id", id).single();
        if (projByOrderId) projectData = projByOrderId;
      } else {
        // 2. Jika bukan order ID, mungkin itu project ID
        const { data: projById } = await supabase.from("projects").select("*, client:profiles!client_id(full_name)").eq("id", id).single();
        if (projById) {
          projectData = projById;
          if (projById.order_id) {
            const { data: orderByProj } = await supabase.from("orders").select("*, client:profiles!client_id(full_name)").eq("id", projById.order_id).single();
            if (orderByProj) orderData = orderByProj;
          }
        }
      }

      if (!orderData && !projectData) {
        setError("Proyek atau pesanan tidak ditemukan.");
      } else {
        setOrder(orderData);
        setProject(projectData);
      }

      setLoading(false);
    };

    fetchDetail();
  }, [id]);

  const displayStatus = project ? project.status : (order ? order.status : "unknown");
  const s = statusStyle[displayStatus] ?? { label: displayStatus, cls: "badge-blue" };
  const title = order?.brief_snapshot?.title || project?.title || "Proyek Tanpa Judul";
  const clientName = order?.client?.full_name || project?.client?.full_name || "-";
  const serviceName = order?.service_snapshot?.service_name || "Layanan Tidak Diketahui";
  const price = order?.agreed_price ? `Rp ${order.agreed_price.toLocaleString()}` : "-";
  
  // Render timeline logic
  const createdAt = order?.created_at || project?.created_at;
  const dateStr = createdAt ? new Date(createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-";

  return (
    <div className="dash-layout">
      <Sidebar role="designer" userName={userName} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <Link href="/designer/dashboard" style={{ fontSize: 13, color: "var(--muted)", textDecoration: "none" }}>Dashboard</Link>
              <span style={{ color: "var(--muted)" }}>/</span>
              <Link href="/designer/projects" style={{ fontSize: 13, color: "var(--muted)", textDecoration: "none" }}>Proyek</Link>
              <span style={{ color: "var(--muted)" }}>/</span>
              <span style={{ fontSize: 13, color: "var(--dark)" }}>Detail</span>
            </div>
            <h1 className="dash-title">{loading ? "Memuat..." : title}</h1>
            {!loading && !error && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
                <span className={`badge ${s.cls}`}>{s.label}</span>
                <span style={{ fontSize: 13, color: "var(--muted)" }}>Klien: {clientName}</span>
              </div>
            )}
          </div>
          {!loading && !error && (
            <div style={{ display: "flex", gap: 8 }}>
              <Link href="/messages" className="btn-sm btn-sm-primary">💬 Buka Chat</Link>
            </div>
          )}
        </div>

        {loading ? (
          <div className="card"><div style={{ padding: "20px", textAlign: "center", color: "var(--muted)" }}>Memuat detail proyek...</div></div>
        ) : error ? (
          <div className="card"><div className="empty-state"><div className="empty-state-title">Error</div><div className="empty-state-desc">{error}</div></div></div>
        ) : (
          <div className="cards-grid">
            <div className="card" style={{ gridColumn: "span 2" }}>
              <h2 className="section-heading" style={{ marginBottom: "16px" }}>Informasi Proyek</h2>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                <div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Judul Brief</div>
                  <div style={{ fontWeight: 600, color: "var(--dark)" }}>{title}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Klien</div>
                  <div style={{ fontWeight: 600, color: "var(--dark)" }}>{clientName}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Layanan yang Dipilih</div>
                  <div style={{ fontWeight: 600, color: "var(--dark)" }}>{serviceName}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Harga Disepakati</div>
                  <div style={{ fontWeight: 600, color: "var(--primary)", fontSize: "16px" }}>{price}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Tanggal Mulai (Dipesan)</div>
                  <div style={{ fontWeight: 600, color: "var(--dark)" }}>{dateStr}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Status Saat Ini</div>
                  <div style={{ fontWeight: 600, color: "var(--dark)" }}><span className={`badge ${s.cls}`}>{s.label}</span></div>
                </div>
              </div>

              {project && typeof project.progress === "number" && (
                <div style={{ marginTop: "32px", paddingTop: "24px", borderTop: "1px solid #f1f5f9" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <div style={{ fontWeight: 600, color: "var(--dark)" }}>Progress Proyek</div>
                    <span className="badge badge-orange">{project.progress}%</span>
                  </div>
                  <div className="progress-bar" style={{ height: 10 }}>
                    <div className="progress-fill" style={{ width: `${project.progress}%` }} />
                  </div>
                </div>
              )}
            </div>

            <div className="card">
              <h2 className="section-heading" style={{ marginBottom: "16px" }}>Timeline & Aktivitas</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ display: "flex", gap: "12px" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--primary)", marginTop: "6px" }}></div>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 600 }}>Pesanan Dibuat</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>{dateStr}</div>
                  </div>
                </div>
                {['accepted', 'waiting_for_payment', 'paid', 'in_progress', 'submitted', 'completed'].includes(order?.status || '') && (
                  <div style={{ display: "flex", gap: "12px" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--primary)", marginTop: "6px" }}></div>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 600 }}>Pesanan Diterima Designer</div>
                      <div style={{ fontSize: "12px", color: "var(--muted)" }}>Status: Menunggu Pembayaran Klien</div>
                    </div>
                  </div>
                )}
                {project && (
                  <div style={{ display: "flex", gap: "12px" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--primary)", marginTop: "6px" }}></div>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 600 }}>Proyek Dimulai</div>
                      <div style={{ fontSize: "12px", color: "var(--muted)" }}>Pembayaran telah dikonfirmasi</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
