"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/lib/supabase";

type Tab = "profile" | "security" | "notifications";

export default function SettingsPage() {
  const { profile, loading: profileLoading } = useUserProfile();
  const [tab, setTab] = useState<Tab>("profile");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
    bio: "",
  });
  const [loaded, setLoaded] = useState(false);

  // Load real profile data from Supabase
  useEffect(() => {
    if (!profile) return;
    const loadProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, phone, location, bio")
        .eq("id", profile.id)
        .single();

      setForm({
        fullName: data?.full_name ?? profile.fullName,
        email: profile.email,
        phone: data?.phone ?? "",
        location: data?.location ?? "",
        bio: data?.bio ?? "",
      });
      setLoaded(true);
    };
    loadProfile();
  }, [profile]);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    await supabase.from("profiles").update({
      full_name: form.fullName,
      phone: form.phone,
      location: form.location,
      bio: form.bio,
    }).eq("id", profile.id);
    setTimeout(() => setSaving(false), 800);
  };

  if (profileLoading || !loaded) return null;

  const initials = form.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="dash-layout">
      <Sidebar role={profile?.role ?? "client"} userName={profile?.fullName ?? "..."} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Pengaturan Akun</h1>
            <p className="dash-subtitle">Kelola informasi dan preferensi akun kamu.</p>
          </div>
        </div>

        <div className="settings-layout">
          {/* Settings nav */}
          <div className="settings-nav">
            {(["profile", "security", "notifications"] as Tab[]).map((t) => (
              <button
                key={t}
                className={`settings-nav-link ${tab === t ? "active" : ""}`}
                onClick={() => setTab(t)}
              >
                {t === "profile" && "👤 Profil"}
                {t === "security" && "🔐 Keamanan"}
                {t === "notifications" && "🔔 Notifikasi"}
              </button>
            ))}
            <button
              className="settings-nav-link"
              style={{ marginTop: 16, color: "#C0392B" }}
              onClick={() => {}}
            >
              🚪 Keluar
            </button>
          </div>

          {/* Settings content */}
          <div>
            {tab === "profile" && (
              <div className="card">
                <div className="card-title" style={{ marginBottom: 24 }}>Informasi Profil</div>

                {/* Avatar */}
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
                  <div className="profile-avatar-lg" style={{ fontSize: 32 }}>{initials}</div>
                  <div>
                    <button className="btn-sm btn-sm-outline">Ganti Foto</button>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>JPG, PNG. Maks 2MB.</div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div className="form-group">
                    <label>Nama Lengkap</label>
                    <div className="input-wrap">
                      <input
                        type="text"
                        style={{ paddingLeft: 14 }}
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <div className="input-wrap">
                      <input
                        type="email"
                        style={{ paddingLeft: 14 }}
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>No. Telepon</label>
                    <div className="input-wrap">
                      <input
                        type="tel"
                        style={{ paddingLeft: 14 }}
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: 16 }}>
                  <label>Bio</label>
                  <textarea
                    className="brief-form"
                    placeholder="Ceritakan sedikit tentang diri kamu..."
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    style={{ width: "100%", padding: "12px 14px", border: "1.5px solid #EDE0D8", borderRadius: 10, fontSize: 14, outline: "none", resize: "vertical", minHeight: 80, fontFamily: "inherit" }}
                  />
                </div>

                <div style={{ marginTop: 24, display: "flex", gap: 12 }}>
                  <button className="btn-sm btn-sm-primary" style={{ padding: "11px 24px", fontSize: 14 }} onClick={handleSave} disabled={saving}>
                    {saving ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                  <button className="btn-sm btn-sm-outline" style={{ padding: "11px 24px", fontSize: 14 }}>Batalkan</button>
                </div>
              </div>
            )}

            {tab === "security" && (
              <div className="card">
                <div className="card-title" style={{ marginBottom: 24 }}>Keamanan Akun</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  <div className="form-group">
                    <label>Kata Sandi Saat Ini</label>
                    <div className="input-wrap">
                      <input type="password" style={{ paddingLeft: 14 }} placeholder="••••••••" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Kata Sandi Baru</label>
                    <div className="input-wrap">
                      <input type="password" style={{ paddingLeft: 14 }} placeholder="Minimal 8 karakter" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Konfirmasi Kata Sandi Baru</label>
                    <div className="input-wrap">
                      <input type="password" style={{ paddingLeft: 14 }} placeholder="Ulangi kata sandi baru" />
                    </div>
                  </div>
                  <div>
                    <button className="btn-sm btn-sm-primary" style={{ padding: "11px 24px", fontSize: 14 }}>
                      Ubah Kata Sandi
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === "notifications" && (
              <div className="card">
                <div className="card-title" style={{ marginBottom: 24 }}>Preferensi Notifikasi</div>
                {[
                  { label: "Rekomendasi AI baru", desc: "Ketika AI menemukan designer yang cocok dengan brief kamu" },
                  { label: "Pesan baru", desc: "Ketika designer mengirim pesan baru" },
                  { label: "Update proyek", desc: "Ketika ada perubahan status proyek" },
                  { label: "Pengingat deadline", desc: "Pengingat 3 hari sebelum deadline proyek" },
                ].map((notif) => (
                  <div key={notif.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: "1px solid #F5EEDE" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--dark)" }}>{notif.label}</div>
                      <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{notif.desc}</div>
                    </div>
                    <label style={{ cursor: "pointer", position: "relative", display: "inline-block", width: 44, height: 24, flexShrink: 0 }}>
                      <input type="checkbox" defaultChecked style={{ opacity: 0, width: 0, height: 0 }} />
                      <span style={{ position: "absolute", inset: 0, background: "var(--orange)", borderRadius: 50, cursor: "pointer" }} />
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
