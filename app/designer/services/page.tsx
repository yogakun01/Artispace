"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/lib/supabase";

interface ServicePackage {
  id: string;
  service_name: string;
  category: string;
  description: string | null;
  price: number | null;
  min_price: number | null;
  max_price: number | null;
  delivery_time: number | null;
  is_active: boolean;
  created_at: string;
}

const CATEGORIES = [
  "UI/UX Design",
  "Branding & Logo",
  "Ilustrasi",
  "Web Design",
  "Social Media",
  "Motion & Video",
  "Kemasan",
  "3D & Rendering",
  "Lainnya",
];

const emptyForm = {
  service_name: "",
  category: CATEGORIES[0],
  description: "",
  price: "",
  delivery_time: "",
  is_active: true,
};

export default function DesignerServicesPage() {
  const { profile, loading: profileLoading } = useUserProfile();
  const [services, setServices] = useState<ServicePackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const getToken = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  };

  const loadServices = async () => {
    setLoading(true);
    const token = await getToken();
    if (!token) { setLoading(false); return; }

    const res = await fetch("/api/services", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const json = await res.json();
    if (json.success) setServices(json.data);
    setLoading(false);
  };

  useEffect(() => {
    if (!profileLoading) loadServices();
  }, [profileLoading]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (s: ServicePackage) => {
    setEditingId(s.id);
    setForm({
      service_name: s.service_name,
      category: s.category,
      description: s.description ?? "",
      price: (s.price ?? s.min_price ?? "").toString(),
      delivery_time: (s.delivery_time ?? "").toString(),
      is_active: s.is_active,
    });
    setError(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.service_name.trim()) return setError("Nama layanan wajib diisi.");
    if (!form.price || isNaN(Number(form.price))) return setError("Harga harus berupa angka.");

    setSaving(true);
    const token = await getToken();
    if (!token) { setSaving(false); return setError("Sesi habis, silakan login ulang."); }

    const payload = { ...form };
    const url = editingId ? `/api/services/${editingId}` : "/api/services";
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();

    setSaving(false);
    if (json.success) {
      setSuccessMsg(editingId ? "Layanan berhasil diperbarui!" : "Layanan berhasil ditambahkan!");
      closeForm();
      await loadServices();
      setTimeout(() => setSuccessMsg(null), 3000);
    } else {
      setError("Gagal menyimpan: " + json.error);
    }
  };

  const handleToggleActive = async (s: ServicePackage) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/services/${s.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...s, is_active: !s.is_active }),
    });
    await loadServices();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus layanan ini? Tindakan tidak dapat dibatalkan.")) return;
    setDeleting(id);
    const token = await getToken();
    if (!token) { setDeleting(null); return; }
    await fetch(`/api/services/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setDeleting(null);
    await loadServices();
  };

  if (profileLoading) return null;

  const formatPrice = (val: number | null) =>
    val ? `Rp ${val.toLocaleString("id-ID")}` : "-";

  return (
    <div className="dash-layout">
      <Sidebar role={profile?.role ?? "designer"} userName={profile?.fullName ?? "..."} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Layanan Saya</h1>
            <p className="dash-subtitle">Kelola paket layanan yang ditawarkan kepada klien.</p>
          </div>
          <button className="btn-sm btn-sm-primary" onClick={openCreate}>
            + Tambah Layanan
          </button>
        </div>

        {successMsg && (
          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#15803d", padding: "12px 16px", borderRadius: 8, marginBottom: 20 }}>
            ✅ {successMsg}
          </div>
        )}

        {/* Modal Form */}
        {showForm && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
            <div style={{ background: "#fff", borderRadius: 16, padding: 32, width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <h2 style={{ margin: 0, fontSize: 20 }}>{editingId ? "Edit Layanan" : "Tambah Layanan Baru"}</h2>
                <button onClick={closeForm} style={{ background: "none", border: "none", fontSize: 24, cursor: "pointer", color: "#64748b" }}>×</button>
              </div>

              {error && (
                <div style={{ background: "#fee2e2", border: "1px solid #fca5a5", color: "#b91c1c", padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSave}>
                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: 6, fontSize: 14 }}>Nama Layanan *</label>
                  <div className="input-wrap">
                    <input
                      type="text"
                      style={{ paddingLeft: 14 }}
                      placeholder="cth: Desain Logo Profesional"
                      value={form.service_name}
                      onChange={e => setForm({ ...form, service_name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: 6, fontSize: 14 }}>Kategori *</label>
                  <select
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", border: "1.5px solid #EDE0D8", borderRadius: 10, fontSize: 14, background: "#fff", color: "var(--dark)" }}
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                  <div className="form-group">
                    <label style={{ display: "block", fontWeight: 600, marginBottom: 6, fontSize: 14 }}>Harga (Rp) *</label>
                    <div className="input-wrap">
                      <input
                        type="number"
                        style={{ paddingLeft: 14 }}
                        placeholder="cth: 500000"
                        value={form.price}
                        onChange={e => setForm({ ...form, price: e.target.value })}
                        min="0"
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label style={{ display: "block", fontWeight: 600, marginBottom: 6, fontSize: 14 }}>Waktu Pengerjaan (hari)</label>
                    <div className="input-wrap">
                      <input
                        type="number"
                        style={{ paddingLeft: 14 }}
                        placeholder="cth: 7"
                        value={form.delivery_time}
                        onChange={e => setForm({ ...form, delivery_time: e.target.value })}
                        min="1"
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", fontWeight: 600, marginBottom: 6, fontSize: 14 }}>Deskripsi Layanan</label>
                  <textarea
                    placeholder="Jelaskan apa yang klien dapatkan dari layanan ini..."
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    style={{ width: "100%", padding: "12px 14px", border: "1.5px solid #EDE0D8", borderRadius: 10, fontSize: 14, resize: "vertical", minHeight: 100, fontFamily: "inherit" }}
                  />
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={form.is_active}
                    onChange={e => setForm({ ...form, is_active: e.target.checked })}
                    style={{ width: 18, height: 18, cursor: "pointer" }}
                  />
                  <label htmlFor="is_active" style={{ fontSize: 14, cursor: "pointer" }}>Aktifkan layanan (tampil ke klien)</label>
                </div>

                <div style={{ display: "flex", gap: 12 }}>
                  <button
                    type="submit"
                    className="btn-sm btn-sm-primary"
                    style={{ flex: 1, padding: "12px 0", fontSize: 15 }}
                    disabled={saving}
                  >
                    {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Layanan"}
                  </button>
                  <button
                    type="button"
                    className="btn-sm btn-sm-outline"
                    style={{ padding: "12px 24px" }}
                    onClick={closeForm}
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Services List */}
        <div className="card" style={{ marginTop: 0 }}>
          {loading ? (
            <div style={{ padding: "40px 0", textAlign: "center", color: "var(--muted)" }}>Memuat layanan...</div>
          ) : services.length === 0 ? (
            <div className="empty-state" style={{ padding: "60px 0" }}>
              <div className="empty-state-icon">📦</div>
              <div className="empty-state-title">Belum ada layanan</div>
              <div className="empty-state-desc">Tambahkan paket layanan agar klien bisa memesan jasamu.</div>
              <button className="btn-sm btn-sm-primary" style={{ marginTop: 20 }} onClick={openCreate}>
                + Tambah Layanan Pertama
              </button>
            </div>
          ) : (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
                {services.map(s => (
                  <div
                    key={s.id}
                    style={{
                      border: "1px solid",
                      borderColor: s.is_active ? "#e2e8f0" : "#f1f5f9",
                      borderRadius: 12,
                      padding: 20,
                      background: s.is_active ? "#fff" : "#f8fafc",
                      opacity: s.is_active ? 1 : 0.75,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, flex: 1 }}>{s.service_name}</h3>
                      <span
                        style={{
                          fontSize: 11,
                          padding: "3px 8px",
                          borderRadius: 20,
                          background: s.is_active ? "#dcfce7" : "#f1f5f9",
                          color: s.is_active ? "#15803d" : "#64748b",
                          fontWeight: 600,
                          flexShrink: 0,
                          marginLeft: 8,
                        }}
                      >
                        {s.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>

                    <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>{s.category}</div>

                    {s.description && (
                      <p style={{ fontSize: 13, color: "#555", marginBottom: 12, lineHeight: 1.5 }}>
                        {s.description.length > 100 ? s.description.substring(0, 100) + "..." : s.description}
                      </p>
                    )}

                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, fontSize: 14 }}>
                      <span style={{ fontWeight: 700, color: "var(--primary)" }}>
                        {formatPrice(s.price ?? s.min_price)}
                      </span>
                      <span style={{ color: "var(--muted)" }}>
                        {s.delivery_time ? `${s.delivery_time} hari` : "—"}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => openEdit(s)}
                        className="btn-sm btn-sm-outline"
                        style={{ flex: 1, fontSize: 13 }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleToggleActive(s)}
                        style={{
                          flex: 1,
                          padding: "6px 0",
                          fontSize: 13,
                          borderRadius: 8,
                          border: "none",
                          cursor: "pointer",
                          background: s.is_active ? "#fff7ed" : "#f0fdf4",
                          color: s.is_active ? "#c2410c" : "#15803d",
                          fontWeight: 600,
                        }}
                      >
                        {s.is_active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        disabled={deleting === s.id}
                        style={{
                          padding: "6px 12px",
                          background: "#fee2e2",
                          color: "#b91c1c",
                          border: "none",
                          borderRadius: 8,
                          cursor: "pointer",
                          fontSize: 13,
                          fontWeight: 600,
                        }}
                      >
                        {deleting === s.id ? "..." : "Hapus"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 20, padding: "12px 16px", background: "#f8fafc", borderRadius: 8, fontSize: 13, color: "var(--muted)", display: "flex", gap: 24 }}>
                <span>Total: {services.length} layanan</span>
                <span>Aktif: {services.filter(s => s.is_active).length}</span>
                <span>Nonaktif: {services.filter(s => !s.is_active).length}</span>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
