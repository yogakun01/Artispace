"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabase";

const briefStatusStyle: Record<string, { label: string; cls: string }> = {
  open:        { label: "Terbuka",  cls: "badge-blue" },
  matched:     { label: "Matched",  cls: "badge-green" },
  in_progress: { label: "Berjalan", cls: "badge-orange" },
  completed:   { label: "Selesai",  cls: "badge-green" },
};

export default function BriefDetailPage() {
  const { id } = useParams() as { id: string };
  const [userName, setUserName] = useState("...");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [brief, setBrief] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBrief = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
      if (profile) setUserName(profile.full_name || "Pengguna");

      const { data, error: fetchError } = await supabase
        .from("briefs")
        .select("*")
        .eq("id", id)
        .eq("client_id", user.id)
        .single();

      if (fetchError || !data) {
        setError("Brief tidak ditemukan atau Anda tidak memiliki akses.");
      } else {
        setBrief(data);
      }
      setLoading(false);
    };
    fetchBrief();
  }, [id]);

  const s = brief ? (briefStatusStyle[brief.status] ?? { label: brief.status, cls: "badge-blue" }) : null;
  const createdAt = brief?.created_at
    ? new Date(brief.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
    : "-";

  return (
    <div className="dash-layout">
      <Sidebar role="client" userName={userName} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <Link href="/dashboard" style={{ fontSize: 13, color: "var(--muted)", textDecoration: "none" }}>Dashboard</Link>
              <span style={{ color: "var(--muted)" }}>/</span>
              <span style={{ fontSize: 13, color: "var(--dark)" }}>Detail Brief</span>
            </div>
            <h1 className="dash-title">{loading ? "Memuat..." : (brief?.title ?? "Brief Tidak Ditemukan")}</h1>
            {!loading && s && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
                <span className={`badge ${s.cls}`}>{s.label}</span>
                <span style={{ fontSize: 13, color: "var(--muted)" }}>Dibuat: {createdAt}</span>
              </div>
            )}
          </div>
          {!loading && brief && (
            <Link href="/recommendation" className="btn-sm btn-sm-primary">🤖 Cari Designer</Link>
          )}
        </div>

        {loading ? (
          <div className="card"><div style={{ padding: "20px", textAlign: "center", color: "var(--muted)" }}>Memuat detail brief...</div></div>
        ) : error ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-state-icon">⚠️</div>
              <div className="empty-state-title">Tidak Ditemukan</div>
              <div className="empty-state-desc">{error}</div>
              <Link href="/dashboard" className="btn-sm btn-sm-outline" style={{ marginTop: 16, display: "inline-block" }}>Kembali ke Dashboard</Link>
            </div>
          </div>
        ) : (
          <div className="card">
            <h2 className="section-heading" style={{ marginBottom: "20px" }}>Informasi Brief</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
              <div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Judul Brief</div>
                <div style={{ fontWeight: 600, color: "var(--dark)" }}>{brief.title}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Preferensi Gaya</div>
                <div style={{ fontWeight: 600, color: "var(--dark)" }}>{brief.style_preference || "-"}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Status</div>
                <div>{s && <span className={`badge ${s.cls}`}>{s.label}</span>}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Tanggal Dibuat</div>
                <div style={{ fontWeight: 600, color: "var(--dark)" }}>{createdAt}</div>
              </div>
              {brief.description && (
                <div style={{ gridColumn: "span 2" }}>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Deskripsi</div>
                  <div style={{ color: "var(--dark)", lineHeight: 1.6 }}>{brief.description}</div>
                </div>
              )}
            </div>

            <div style={{ marginTop: "32px", paddingTop: "24px", borderTop: "1px solid #f1f5f9", display: "flex", gap: 8 }}>
              <Link href="/recommendation" className="btn-sm btn-sm-primary">🤖 Temukan Designer via AI</Link>
              <Link href="/dashboard" className="btn-sm btn-sm-outline">← Kembali ke Dashboard</Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
