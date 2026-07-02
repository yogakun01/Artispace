/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabase";

interface Project {
  id: string; title: string; status: string; progress: number;
  client: any;
}
interface Message {
  id: string; content: string; created_at: string;
  sender: any;
}
interface Stats {
  activeProjects: number; completedProjects: number; rating: number; totalReviews: number;
}

const statusStyle: Record<string, { label: string; cls: string }> = {
  active:    { label: "Berjalan",  cls: "badge-orange" },
  review:    { label: "Review",    cls: "badge-blue" },
  revision:  { label: "Revisi",    cls: "badge-blue" },
  completed: { label: "Selesai",   cls: "badge-green" },
};

function SkeletonRow() {
  return <div className="skeleton skeleton-row" />;
}

export default function DesignerDashboard() {
  const [userName, setUserName] = useState("...");
  const [projects, setProjects] = useState<Project[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, designerRes] = await Promise.all([
        supabase.from("profiles").select("full_name").eq("id", user.id).single(),
        supabase.from("designers").select("id,rating,total_reviews").eq("user_id", user.id).single(),
      ]);

      if (profileRes.error) {
        setError("Gagal memuat profil, coba lagi");
        setLoading(false);
        return;
      }

      if (profileRes.data) setUserName(profileRes.data.full_name || "Designer");

      if (designerRes.data) {
        const designerId = designerRes.data.id;

        const [projectsRes, msgsRes, ordersRes] = await Promise.all([
          supabase.from("projects")
            .select("id,title,status,progress,client:client_id(full_name)")
            .eq("designer_id", designerId)
            .order("created_at", { ascending: false }).limit(5),
          supabase.from("messages")
            .select("id,content,created_at,sender:sender_id(full_name)")
            .eq("receiver_id", user.id)
            .order("created_at", { ascending: false }).limit(3),
          supabase.from("orders")
            .select("id, status, agreed_price, created_at, brief_snapshot, service_snapshot, client:profiles!client_id(full_name)")
            .eq("designer_id", designerId)
            .order("created_at", { ascending: false }).limit(20),
        ]);



        if (projectsRes.error || msgsRes.error) {
          setError("Gagal memuat proyek atau pesan, coba lagi");
        }

        if (ordersRes.data) {
          setOrders(ordersRes.data);
        }

        if (projectsRes.data) {
          const dbProjects = projectsRes.data as Project[];
          setProjects(dbProjects);
          setStats({
            activeProjects: dbProjects.filter(p => p.status === "active" || p.status === "review").length,
            completedProjects: dbProjects.filter(p => p.status === "completed").length,
            rating: designerRes.data.rating ?? 0,
            totalReviews: designerRes.data.total_reviews ?? 0,
          });
        }
        if (msgsRes.data) setMessages(msgsRes.data as Message[]);
      } else {
        // Designer record not yet created (trigger might be delayed)
        setStats({ activeProjects: 0, completedProjects: 0, rating: 0, totalReviews: 0 });
      }
    } catch (e: any) {
      console.error(e);
      setError("Gagal memuat dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    setProcessingId(orderId);
    const url = `/api/orders/${orderId}/status`;
    console.log("[handleUpdateOrderStatus] orderId:", orderId);
    console.log("[handleUpdateOrderStatus] URL:", url);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      console.log("[handleUpdateOrderStatus] session exists:", !!session);
      const res = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": session ? `Bearer ${session.access_token}` : ""
        },
        body: JSON.stringify({ status: newStatus }),
      });
      console.log("[handleUpdateOrderStatus] HTTP status:", res.status);
      const json = await res.json();
      console.log("[handleUpdateOrderStatus] Response:", json);
      if (json.success) {
        await fetchDashboardData();
      } else {
        alert("Gagal update status: " + json.error);
      }
    } catch (e) {
      console.error("[handleUpdateOrderStatus] Error:", e);
      alert("Terjadi kesalahan.");
    } finally {
      setProcessingId(null);
    }
  };

  const firstName = userName.split(" ")[0];

  return (
    <div className="dash-layout">
      <Sidebar role="designer" userName={userName} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">
              {loading ? "Halo! 🎨" : `Halo, ${firstName}! 🎨`}
            </h1>
            <p className="dash-subtitle">Pantau proyek dan undangan baru kamu.</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Link href="/designer/services" className="btn-sm btn-sm-outline">Layanan Saya</Link>
            <Link href="/designer/portfolio" className="btn-sm btn-sm-outline">Portfolio</Link>
            <Link href="/designer/profile" className="btn-sm btn-sm-primary">Edit Profil</Link>
          </div>
        </div>

        {error && (
          <div style={{ padding: "16px", background: "#fdf3f3", color: "#d93025", borderRadius: "8px", marginBottom: "20px" }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Stats */}
        <div className="stats-row">
          {loading ? (
            [1,2,3,4].map(i => <div key={i} className="stat-card"><div className="skeleton skeleton-stat" /></div>)
          ) : (
            <>
              <div className="stat-card">
                <div className="stat-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                  </svg>
                </div>
                <div className="stat-card-value">{stats?.activeProjects ?? 0}</div>
                <div className="stat-card-label">Proyek Aktif</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <div className="stat-card-value">{stats?.completedProjects ?? 0}</div>
                <div className="stat-card-label">Proyek Selesai</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
                  </svg>
                </div>
                <div className="stat-card-value">
                  {stats?.rating ? stats.rating.toFixed(1) : "-"}
                </div>
                <div className="stat-card-label">Rating ({stats?.totalReviews ?? 0} ulasan)</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                  </svg>
                </div>
                <div className="stat-card-value">{messages.length}</div>
                <div className="stat-card-label">Pesan Baru</div>
              </div>
            </>
          )}
        </div>

        <div className="cards-grid">
          {/* Pesanan Baru */}
          <div className="card" style={{ gridColumn: "span 2" }}>
            <div className="section-header">
              <h2 className="section-heading">Pesanan Baru</h2>
            </div>
            {loading ? (
              [1].map(i => <SkeletonRow key={i} />)
            ) : orders.filter(o => o.status === 'pending_designer_review').length === 0 ? (
              <div className="empty-state" style={{ padding: "20px 0" }}>
                <div className="empty-state-icon" style={{ fontSize: 24 }}>📬</div>
                <div className="empty-state-desc" style={{ fontSize: 13 }}>Belum ada pesanan baru.</div>
              </div>
            ) : orders.filter(o => o.status === 'pending_designer_review').map((order) => (
              <div key={order.id} className="list-item" style={{ flexDirection: "column", alignItems: "stretch", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div className="list-item-title" style={{ fontSize: 16 }}>{order.brief_snapshot?.title || "Tanpa Judul"}</div>
                    <div className="list-item-sub" style={{ marginTop: 4 }}>
                      <span style={{ fontWeight: 600 }}>Klien:</span> {order.client?.full_name ?? "-"} &bull; <span style={{ fontWeight: 600 }}>Layanan:</span> {order.service_snapshot?.service_name || "Layanan"}
                    </div>
                  </div>
                  <span className="badge badge-orange">Menunggu</span>
                </div>
                
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #f1f5f9", paddingTop: 12, marginTop: 4 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>Harga Disepakati</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "var(--primary)" }}>Rp {order.agreed_price?.toLocaleString()}</div>
                  </div>
                  <div style={{ fontSize: 11, color: "var(--muted)", textAlign: "right" }}>
                    {new Date(order.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <button 
                    onClick={() => handleUpdateOrderStatus(order.id, 'accepted')}
                    disabled={processingId === order.id}
                    className="btn-sm btn-sm-primary" style={{ flex: 1, padding: "8px 0" }}>
                    {processingId === order.id ? "Memproses..." : "Terima"}
                  </button>
                  <button 
                    onClick={() => handleUpdateOrderStatus(order.id, 'rejected')}
                    disabled={processingId === order.id}
                    className="btn-sm btn-sm-outline" style={{ flex: 1, padding: "8px 0", borderColor: "#fca5a5", color: "#ef4444" }}>
                    Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Active Projects */}
          <div className="card" style={{ gridColumn: "span 2" }}>
            <div className="section-header">
              <h2 className="section-heading">Proyek Aktif</h2>
              <Link href="/designer/projects" className="btn-sm btn-sm-outline">Lihat Semua</Link>
            </div>
            {loading ? (
              [1,2,3].map(i => <SkeletonRow key={i} />)
            ) : projects.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📂</div>
                <div className="empty-state-title">Belum ada proyek</div>
                <div className="empty-state-desc">
                  Proyek akan muncul di sini setelah klien memilih kamu dari rekomendasi AI.
                </div>
              </div>
            ) : projects.map((proj) => {
              const s = statusStyle[proj.status] ?? { label: proj.status, cls: "badge-blue" };
              return (
                <Link href={`/designer/projects/${proj.id}`} key={proj.id} className="list-item" style={{ flexDirection: "column", alignItems: "flex-start", gap: 8, textDecoration: "none", color: "inherit" }}>
                  <div style={{ display: "flex", width: "100%", alignItems: "center" }}>
                    <div className="list-item-info" style={{ flex: 1 }}>
                      <div className="list-item-title">{proj.title}</div>
                      <div className="list-item-sub">Klien: {proj.client?.full_name ?? "-"}</div>
                    </div>
                    <span className={`badge ${s.cls}`}>{s.label}</span>
                  </div>
                  {typeof proj.progress === "number" && (
                    <div style={{ width: "100%" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>
                        <span>Progress</span><span>{proj.progress}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${proj.progress}%` }} />
                      </div>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Messages */}
          <div className="card">
            <div className="card-title">
              💬 Pesan Baru
              <Link href="/messages" className="btn-sm btn-sm-outline" style={{ fontSize: 12 }}>Buka</Link>
            </div>
            {loading ? (
              [1,2].map(i => <SkeletonRow key={i} />)
            ) : messages.length === 0 ? (
              <div className="empty-state" style={{ padding: "24px 0" }}>
                <div className="empty-state-icon" style={{ fontSize: 32 }}>💬</div>
                <div className="empty-state-desc">Belum ada pesan masuk.</div>
              </div>
            ) : messages.map((msg) => (
              <div key={msg.id} className="list-item">
                <div className="conv-avatar" style={{ fontSize: 14, fontWeight: 700 }}>
                  {(msg.sender?.full_name ?? "?")[0]}
                </div>
                <div className="list-item-info">
                  <div className="list-item-title">{msg.sender?.full_name ?? "Seseorang"}</div>
                  <div className="list-item-sub">{msg.content.slice(0, 50)}{msg.content.length > 50 ? "..." : ""}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="card">
            <div className="card-title">⚡ Aksi Cepat</div>
            {[
              { href: "/designer/services", icon: "📦", label: "Kelola Layanan" },
              { href: "/designer/profile", icon: "👤", label: "Edit Profil" },
              { href: "/designer/portfolio", icon: "🖼️", label: "Kelola Portfolio" },
              { href: "/settings", icon: "⚙️", label: "Pengaturan Akun" },
            ].map(a => (
              <Link key={a.href} href={a.href} className="list-item" style={{ textDecoration: "none" }}>
                <div className="conv-avatar" style={{ fontSize: 18 }}>{a.icon}</div>
                <div className="list-item-info">
                  <div className="list-item-title">{a.label}</div>
                </div>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                  <path d="M9 18l6-6-6-6"/>
                </svg>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
