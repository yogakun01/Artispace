/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabase";

interface Brief {
  id: string; title: string; style_preference: string; status: string;
}
interface Order {
  id: string; status: string; agreed_price?: number; created_at: string;
  brief_snapshot?: any; service_snapshot?: any;
  designer?: { profile?: { full_name: string } };
}
interface Message {
  id: string; content: string; created_at: string;
  sender: any;
}
interface Stats {
  activeBriefs: number; activeOrders: number; completedOrders: number;
}

const briefStatusStyle: Record<string, { label: string; cls: string }> = {
  open:        { label: "Terbuka",  cls: "badge-blue" },
  matched:     { label: "Matched",  cls: "badge-green" },
  in_progress: { label: "Berjalan", cls: "badge-orange" },
  completed:   { label: "Selesai",  cls: "badge-green" },
};

const orderStatusStyle: Record<string, { label: string; cls: string }> = {
  pending_designer_review: { label: "Menunggu Designer", cls: "badge-orange" },
  accepted:                { label: "Diterima",          cls: "badge-blue" },
  waiting_for_payment:     { label: "Bayar Sekarang",    cls: "badge-orange" },
  in_progress:             { label: "Dikerjakan",        cls: "badge-blue" },
  submitted:               { label: "Review",            cls: "badge-orange" },
  revision_requested:      { label: "Revisi",            cls: "badge-red" },
  approved:                { label: "Disetujui",         cls: "badge-green" },
  completed:               { label: "Selesai",           cls: "badge-green" },
  cancelled:               { label: "Dibatalkan",        cls: "badge-red" },
  rejected:                { label: "Ditolak",           cls: "badge-red" },
};

function SkeletonRow() {
  return <div className="skeleton skeleton-row" />;
}

export default function ClientDashboard() {
  const [userName, setUserName] = useState("...");
  const [userRole, setUserRole] = useState<"client" | "designer">("client");
  const [briefs, setBriefs] = useState<Brief[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase.from("profiles").select("full_name, role").eq("id", user.id).single();
      if (!profile) {
        setError("Profil tidak ditemukan.");
        setLoading(false);
        return;
      }

      setUserName(profile.full_name || "Pengguna");
      const role = profile.role === "designer" ? "designer" : "client";
      setUserRole(role);

      if (role === "client") {
        const [briefsRes, ordersRes, msgsRes] = await Promise.all([
          supabase.from("briefs")
            .select("id,title,style_preference,status")
            .eq("client_id", user.id)
            .order("created_at", { ascending: false })
            .limit(5),
          supabase.from("orders")
            .select("id,status,agreed_price,created_at,brief_snapshot,service_snapshot")
            .eq("client_id", user.id)
            .order("created_at", { ascending: false })
            .limit(5),
          supabase.from("messages")
            .select("id,content,created_at,sender:sender_id(full_name)")
            .eq("receiver_id", user.id)
            .order("created_at", { ascending: false })
            .limit(3),
        ]);

        if (briefsRes.data) setBriefs(briefsRes.data);
        if (ordersRes.data) setOrders(ordersRes.data as Order[]);
        if (msgsRes.data) setMessages(msgsRes.data as Message[]);

        setStats({
          activeBriefs: briefsRes.data?.filter(b => b.status !== "completed").length ?? 0,
          activeOrders: ordersRes.data?.filter(o => !["completed", "cancelled", "rejected"].includes(o.status)).length ?? 0,
          completedOrders: ordersRes.data?.filter(o => o.status === "completed" || o.status === "approved").length ?? 0,
        });
      }
      setLoading(false);
    };
    load();
  }, []);

  const firstName = userName.split(" ")[0];

  return (
    <div className="dash-layout">
      <Sidebar role={userRole} userName={userName} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">
              {loading ? "Selamat datang 👋" : `Selamat datang, ${firstName} 👋`}
            </h1>
            <p className="dash-subtitle">Pantau brief dan pesanan kamu di sini.</p>
          </div>
          {userRole === "client" && (
            <Link href="/create-brief" className="btn-sm btn-sm-primary">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M12 5v14M5 12h14"/>
              </svg>
              Buat Brief Baru
            </Link>
          )}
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
                    <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                  </svg>
                </div>
                <div className="stat-card-value">{stats?.activeBriefs ?? 0}</div>
                <div className="stat-card-label">Brief Aktif</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
                  </svg>
                </div>
                <div className="stat-card-value">{stats?.activeOrders ?? 0}</div>
                <div className="stat-card-label">Pesanan Aktif</div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <div className="stat-card-value">{stats?.completedOrders ?? 0}</div>
                <div className="stat-card-label">Pesanan Selesai</div>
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
          {/* Brief Terbaru */}
          <div className="card" style={{ gridColumn: "span 2" }}>
            <div className="section-header">
              <h2 className="section-heading">Brief Terbaru</h2>
              <Link href="/create-brief" className="btn-sm btn-sm-outline">+ Buat Brief</Link>
            </div>
            {loading ? (
              [1,2,3].map(i => <SkeletonRow key={i} />)
            ) : briefs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📝</div>
                <div className="empty-state-title">Belum ada brief</div>
                <div className="empty-state-desc">Buat brief pertamamu untuk menemukan designer yang tepat.</div>
                <Link href="/create-brief" className="btn-sm btn-sm-primary" style={{ marginTop: 16, display: "inline-block" }}>Buat Brief Sekarang</Link>
              </div>
            ) : briefs.map((brief) => {
              const s = briefStatusStyle[brief.status] ?? { label: brief.status, cls: "badge-blue" };
              return (
                <Link key={brief.id} href={`/briefs/${brief.id}`} className="list-item" style={{ textDecoration: "none", color: "inherit" }}>
                  <div className="list-item-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                    </svg>
                  </div>
                  <div className="list-item-info">
                    <div className="list-item-title">{brief.title}</div>
                    <div className="list-item-sub">Gaya: {brief.style_preference || "-"}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className={`badge ${s.cls}`}>{s.label}</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2" width="16" height="16">
                      <path d="M9 18l6-6-6-6"/>
                    </svg>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Pesanan Saya */}
          <div className="card" style={{ gridColumn: "span 2" }}>
            <div className="section-header">
              <h2 className="section-heading">🛒 Pesanan Saya</h2>
              <Link href="/orders" className="btn-sm btn-sm-outline">Lihat Semua</Link>
            </div>
            {loading ? (
              [1,2].map(i => <SkeletonRow key={i} />)
            ) : orders.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🛒</div>
                <div className="empty-state-title">Belum ada pesanan</div>
                <div className="empty-state-desc">Pesanan akan muncul setelah kamu memilih designer dari rekomendasi AI.</div>
              </div>
            ) : orders.map((order) => {
              const s = orderStatusStyle[order.status] ?? { label: order.status, cls: "badge-blue" };
              const needsPayment = order.status === "waiting_for_payment";
              return (
                <Link key={order.id} href={`/orders/${order.id}`} className="list-item" style={{ textDecoration: "none", color: "inherit" }}>
                  <div className="list-item-icon" style={{ background: needsPayment ? "var(--orange-mid)" : "var(--primary-mid)", color: needsPayment ? "var(--orange)" : "var(--primary)" }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
                    </svg>
                  </div>
                  <div className="list-item-info">
                    <div className="list-item-title">{order.brief_snapshot?.title || order.service_snapshot?.service_name || "Pesanan"}</div>
                    <div className="list-item-sub">
                      {order.agreed_price ? `Rp ${order.agreed_price.toLocaleString()}` : "-"} &bull;{" "}
                      {new Date(order.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className={`badge ${s.cls}`}>{s.label}</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2" width="16" height="16">
                      <path d="M9 18l6-6-6-6"/>
                    </svg>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Recent Messages */}
          <div className="card">
            <div className="card-title">
              💬 Pesan Terbaru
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
                <div className="conv-avatar" style={{ fontSize: 14, fontWeight: 700, background: "var(--orange-mid)", color: "var(--orange)" }}>
                  {(msg.sender?.full_name ?? "?")[0]}
                </div>
                <div className="list-item-info">
                  <div className="list-item-title">{msg.sender?.full_name ?? "Seseorang"}</div>
                  <div className="list-item-sub">{msg.content.slice(0, 50)}{msg.content.length > 50 ? "..." : ""}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="card-title">⚡ Aksi Cepat</div>
            {[
              { href: "/create-brief",   icon: "📝", label: "Buat Brief Baru" },
              { href: "/recommendation", icon: "🤖", label: "Lihat Rekomendasi AI" },
              { href: "/explore",        icon: "🔍", label: "Explore Designer" },
              { href: "/orders",         icon: "🛒", label: "Lihat Semua Pesanan" },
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
