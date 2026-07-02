"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import { supabase } from "@/lib/supabase";

interface Project {
  id: string;
  title: string;
  status: string;
  progress?: number;
  client?: { full_name: string };
}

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

export default function DesignerProjectsPage() {
  const [userName, setUserName] = useState("...");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, designerRes] = await Promise.all([
        supabase.from("profiles").select("full_name").eq("id", user.id).single(),
        supabase.from("designers").select("id").eq("user_id", user.id).single(),
      ]);

      if (profileRes.data) setUserName(profileRes.data.full_name || "Designer");

      if (designerRes.data) {
        const designerId = designerRes.data.id;

        const [projectsRes, ordersRes] = await Promise.all([
          supabase.from("projects")
            .select("id,title,status,progress,client:client_id(full_name)")
            .eq("designer_id", designerId)
            .order("created_at", { ascending: false }),
          supabase.from("orders")
            .select("id, status, agreed_price, created_at, brief_snapshot, service_snapshot, client:profiles!client_id(full_name)")
            .eq("designer_id", designerId)
            .order("created_at", { ascending: false }),
        ]);

        const dbProjects = (projectsRes.data || []) as unknown as Project[];
        setProjects(dbProjects);
      }
      setLoading(false);
    };
    fetchProjects();
  }, []);

  return (
    <div className="dash-layout">
      <Sidebar role="designer" userName={userName} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <Link href="/designer/dashboard" style={{ fontSize: 13, color: "var(--muted)", textDecoration: "none" }}>Dashboard</Link>
              <span style={{ color: "var(--muted)" }}>/</span>
              <span style={{ fontSize: 13, color: "var(--dark)" }}>Proyek</span>
            </div>
            <h1 className="dash-title">Semua Proyek</h1>
            <p className="dash-subtitle">Daftar semua proyek aktif dan pesanan yang sedang berjalan.</p>
          </div>
        </div>

        <div className="card">
          {loading ? (
            <div style={{ padding: "20px", textAlign: "center", color: "var(--muted)" }}>Memuat proyek...</div>
          ) : projects.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📂</div>
              <div className="empty-state-title">Belum ada proyek</div>
              <div className="empty-state-desc">Proyek akan muncul di sini setelah klien memilih layanan Anda.</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {projects.map((proj) => {
                const s = statusStyle[proj.status] ?? { label: proj.status, cls: "badge-blue" };
                return (
                  <Link href={`/designer/projects/${proj.id}`} key={proj.id} className="list-item" style={{ flexDirection: "column", alignItems: "flex-start", gap: 8, textDecoration: "none", color: "inherit", padding: "16px", border: "1px solid #f1f5f9", borderRadius: "8px" }}>
                    <div style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "space-between" }}>
                      <div className="list-item-info">
                        <div className="list-item-title" style={{ fontSize: "16px", marginBottom: "4px" }}>{proj.title}</div>
                        <div className="list-item-sub" style={{ fontSize: "13px" }}>Klien: {proj.client?.full_name ?? "-"}</div>
                      </div>
                      <span className={`badge ${s.cls}`}>{s.label}</span>
                    </div>
                    {typeof proj.progress === "number" && (
                      <div style={{ width: "100%", marginTop: "8px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>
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
          )}
        </div>
      </main>
    </div>
  );
}
