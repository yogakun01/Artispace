/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/lib/supabase";

export default function ProjectWorkspacePage() {
  const { profile, loading: profileLoading } = useUserProfile();
  const [tab, setTab] = useState<"overview" | "files" | "activity">("overview");
  const [project, setProject] = useState<any>(null);
  const [designerName, setDesignerName] = useState<string>("-");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    const load = async () => {
      const isDesigner = profile.role === "designer";
      let q = supabase.from("projects").select("*").order("created_at", { ascending: false }).limit(1);
      if (isDesigner) {
        const { data: d } = await supabase.from("designers").select("id").eq("user_id", profile.id).single();
        if (d) q = q.eq("designer_id", d.id);
      } else {
        q = q.eq("client_id", profile.id);
      }
      const { data } = await q;
      if (data?.[0]) {
        setProject(data[0]);
        if (data[0].designer_id) {
          const { data: dr } = await supabase.from("designers").select("user_id").eq("id", data[0].designer_id).single();
          if (dr) {
            const { data: pr } = await supabase.from("profiles").select("full_name").eq("id", dr.user_id).single();
            if (pr) setDesignerName(pr.full_name);
          }
        }
      }
      setLoading(false);
    };
    load();
  }, [profile]);

  if (profileLoading || loading) return null;

  return (
    <div className="dash-layout">
      <Sidebar role={profile?.role ?? "client"} userName={profile?.fullName ?? "..."} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <Link href="/dashboard" style={{ fontSize: 13, color: "var(--muted)", textDecoration: "none" }}>Dashboard</Link>
              <span style={{ color: "var(--muted)" }}>/</span>
              <span style={{ fontSize: 13, color: "var(--dark)" }}>Proyek</span>
            </div>
            <h1 className="dash-title">{project?.title ?? "Belum ada proyek"}</h1>
            {project && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
                <span className="badge badge-orange">{project.status}</span>
                <span style={{ fontSize: 13, color: "var(--muted)" }}>Bersama {designerName}</span>
              </div>
            )}
          </div>
          {project && (
            <div style={{ display: "flex", gap: 8 }}>
              <Link href="/messages" className="btn-sm btn-sm-outline">💬 Chat Designer</Link>
              <Link href={`/payment/${project.id}`} className="btn-sm btn-sm-primary">💳 Bayar Sekarang</Link>
            </div>
          )}
        </div>

        {!project ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-state-icon">📁</div>
              <div className="empty-state-title">Belum ada proyek</div>
              <div className="empty-state-desc">Proyek akan muncul setelah brief kamu di-match dengan designer.</div>
            </div>
          </div>
        ) : (
          <>
            <div className="card" style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ fontWeight: 700, color: "var(--dark)" }}>Progress Proyek</div>
                <span className="badge badge-orange">{project.progress ?? 0}%</span>
              </div>
              <div className="progress-bar" style={{ height: 10 }}>
                <div className="progress-fill" style={{ width: `${project.progress ?? 0}%` }} />
              </div>
            </div>

            <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "white", padding: 4, borderRadius: 12, border: "1px solid rgba(244,103,26,0.06)", width: "fit-content" }}>
              {(["overview", "files", "activity"] as const).map((t) => (
                <button key={t} onClick={() => setTab(t)} className={`btn-sm ${tab === t ? "btn-sm-primary" : "btn-sm-outline"}`} style={{ border: "none", borderRadius: 8 }}>
                  {t === "overview" && "📋 Overview"}
                  {t === "files" && "📁 File"}
                  {t === "activity" && "⏱️ Aktivitas"}
                </button>
              ))}
            </div>

            <div className="workspace-grid">
              <div>
                {tab === "overview" && (
                  <div className="card">
                    <div className="card-title">Detail</div>
                    <div className="list-item"><div style={{ width: 100, fontSize: 13, color: "var(--muted)" }}>Judul</div><div style={{ fontSize: 14, fontWeight: 500 }}>{project.title}</div></div>
                    <div className="list-item"><div style={{ width: 100, fontSize: 13, color: "var(--muted)" }}>Status</div><div style={{ fontSize: 14, fontWeight: 500 }}>{project.status}</div></div>
                  </div>
                )}
                {tab === "files" && (
                  <div className="card"><div className="card-title">File Proyek</div><div className="empty-state" style={{ padding: "24px 0" }}><div className="empty-state-desc">Belum ada file.</div></div></div>
                )}
                {tab === "activity" && (
                  <div className="card"><div className="card-title">Aktivitas</div><div className="list-item"><div style={{ fontSize: 20, width: 32 }}>🚀</div><div className="list-item-info"><div className="list-item-title">Proyek dimulai</div></div></div></div>
                )}
              </div>
              <div className="workspace-col-right">
                <div className="card">
                  <div className="card-title">Designer</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ fontSize: 32 }}>🎨</div>
                    <div><div style={{ fontWeight: 700 }}>{designerName}</div><div style={{ fontSize: 12, color: "var(--muted)" }}>Designer</div></div>
                  </div>
                  <Link href="/messages" className="btn-sm btn-sm-outline" style={{ width: "100%", textAlign: "center", marginTop: 14 }}>Kirim Pesan</Link>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
