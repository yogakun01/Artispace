"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/lib/supabase";

export default function DesignerProfilePage() {
  const { profile, loading: profileLoading } = useUserProfile();
  const [editing, setEditing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState({
    name: "",
    specialty: "",
    bio: "",
    skills: "",
    rate: "",
    location: "",
  });

  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!editing) {
      setEditing(true);
      return;
    }
    
    setSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert("Sesi habis, silakan login ulang.");
        setSaving(false);
        return;
      }

      console.log("[Client] Request Payload to /api/profile:", form);

      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`
        },
        body: JSON.stringify(form)
      });
      const json = await res.json();
      console.log("[Client] Response from /api/profile:", { status: res.status, data: json });

      if (json.success) {
        alert("Profil berhasil diperbarui!");
        setEditing(false);
      } else {
        alert("Gagal menyimpan profil: " + json.error);
      }
    } catch (err: any) {
      console.error(err);
      alert("Terjadi kesalahan: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!profile) return;
    const load = async () => {
      const { data: d } = await supabase
        .from("designers")
        .select("specialty, hourly_rate, skills")
        .eq("user_id", profile.id)
        .single();
      const { data: p } = await supabase
        .from("profiles")
        .select("full_name, bio, location")
        .eq("id", profile.id)
        .single();
      setForm({
        name: p?.full_name ?? profile.fullName,
        specialty: d?.specialty ?? "",
        bio: p?.bio ?? "",
        skills: (d?.skills ?? []).join(", "),
        rate: d?.hourly_rate?.toString() ?? "",
        location: p?.location ?? "",
      });
      setLoaded(true);
    };
    load();
  }, [profile]);

  if (profileLoading || !loaded) return null;

  return (
    <div className="dash-layout">
      <Sidebar role={profile?.role ?? "designer"} userName={profile?.fullName ?? "..."} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Profil Saya</h1>
            <p className="dash-subtitle">Informasi yang dilihat klien di profil publikmu.</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <a href="/designer/1" target="_blank" className="btn-sm btn-sm-outline">
              Lihat Profil Publik
            </a>
            <button className="btn-sm btn-sm-primary" onClick={handleSave} disabled={saving}>
              {saving ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Edit Profil"}
            </button>
          </div>
        </div>

        {/* Profile completeness */}
        <div className="card" style={{ marginBottom: 24, background: "var(--orange-pale)", border: "1px solid rgba(244,103,26,0.2)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <div style={{ fontWeight: 700, color: "var(--dark)" }}>Kelengkapan Profil</div>
            <span style={{ fontWeight: 700, color: "var(--orange)" }}>80%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: "80%" }} />
          </div>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 8 }}>
            Profil lengkap mendapat 3x lebih banyak undangan proyek dari AI.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 24 }}>
          <div>
            <div className="card">
              <div className="card-title" style={{ marginBottom: 24 }}>Informasi Utama</div>

              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
                <div className="profile-avatar-lg">🎨</div>
                {editing && <button className="btn-sm btn-sm-outline">Ganti Foto</button>}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="form-group">
                  <label>Nama Lengkap</label>
                  <div className="input-wrap">
                    <input
                      type="text"
                      style={{ paddingLeft: 14 }}
                      value={form.name}
                      disabled={!editing}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Spesialisasi</label>
                  <div className="input-wrap">
                    <input
                      type="text"
                      style={{ paddingLeft: 14 }}
                      value={form.specialty}
                      disabled={!editing}
                      onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Lokasi</label>
                  <div className="input-wrap">
                    <input
                      type="text"
                      style={{ paddingLeft: 14 }}
                      value={form.location}
                      disabled={!editing}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Tarif Mulai Dari (Rp)</label>
                  <div className="input-wrap">
                    <input
                      type="text"
                      style={{ paddingLeft: 14 }}
                      value={form.rate}
                      disabled={!editing}
                      onChange={(e) => setForm({ ...form, rate: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group" style={{ marginTop: 16 }}>
                <label>Bio / Tentang Kamu</label>
                <textarea
                  disabled={!editing}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  style={{ width: "100%", padding: "12px 14px", border: "1.5px solid #EDE0D8", borderRadius: 10, fontSize: 14, outline: "none", resize: "vertical", minHeight: 100, fontFamily: "inherit", color: "var(--dark)", background: editing ? "white" : "#FAF5F0" }}
                />
              </div>

              <div className="form-group" style={{ marginTop: 16 }}>
                <label>Keahlian (pisahkan dengan koma)</label>
                <div className="input-wrap">
                  <input
                    type="text"
                    style={{ paddingLeft: 14 }}
                    value={form.skills}
                    disabled={!editing}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card">
              <div className="card-title">Statistik</div>
              {[
                { label: "Rating", value: "★ 4.9 (48 ulasan)" },
                { label: "Proyek Selesai", value: "68+" },
                { label: "Response Rate", value: "98%" },
                { label: "Response Time", value: "< 12 jam" },
              ].map((s) => (
                <div key={s.label} className="list-item" style={{ paddingBottom: 8 }}>
                  <div style={{ fontSize: 13, color: "var(--muted)", flex: 1 }}>{s.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "var(--dark)" }}>{s.value}</div>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="card-title">Ketersediaan</div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 14, color: "var(--dark)" }}>Tersedia untuk proyek</span>
                <label style={{ cursor: "pointer", position: "relative", display: "inline-block", width: 44, height: 24 }}>
                  <input type="checkbox" defaultChecked style={{ opacity: 0, width: 0, height: 0 }} />
                  <span style={{ position: "absolute", inset: 0, background: "var(--orange)", borderRadius: 50 }} />
                </label>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
