"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function DesignerProfileClient({
  designer,
  services,
  portfolios,
  briefId,
  designerId
}: {
  designer: any;
  services: any[];
  portfolios: any[];
  briefId: string | null;
  designerId: string;
}) {
  const router = useRouter();
  const [orderingServiceId, setOrderingServiceId] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  const handleOrder = async (serviceId: string) => {
    if (!briefId) {
      setOrderError("briefId tidak ada di URL. Kembali ke halaman rekomendasi.");
      return;
    }
    if (!designerId) {
      setOrderError("Data desainer tidak ditemukan.");
      return;
    }

    setOrderError(null);
    setOrderingServiceId(serviceId);

    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session) {
        setOrderError("Sesi tidak ditemukan. Silakan login ulang.");
        setOrderingServiceId(null);
        return;
      }

      const payload = {
        brief_id: briefId,
        service_package_id: serviceId,
        designer_id: designerId,
      };

      console.log("[Client] Request Payload to /api/orders:", payload);

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      console.log("[Client] Response from /api/orders:", { status: res.status, data: json });

      if (json.success) {
        router.push(`/orders/${json.data.id}`);
      } else {
        setOrderError(`Gagal membuat pesanan: ${json.error ?? "Error tidak diketahui"}`);
        setOrderingServiceId(null);
      }
    } catch (err: any) {
      setOrderError(`Terjadi kesalahan: ${err?.message ?? String(err)}`);
      setOrderingServiceId(null);
    }
  };

  const hasBriefContext = Boolean(briefId);

  if (!designer) {
    return (
      <div style={{ padding: 100, textAlign: "center", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
        <h2>Desainer tidak ditemukan.</h2>
        <Link href="/explore" className="btn-auth">Kembali ke Explore</Link>
      </div>
    );
  }

  return (
    <>
      <nav style={{ padding: "16px 24px", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", background: "#fff", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button
            onClick={() => router.back()}
            style={{ background: "none", border: "1px solid #eee", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 13, color: "var(--muted)", display: "flex", alignItems: "center", gap: 6 }}
          >
            ← Kembali
          </button>
          <Link href="/dashboard" style={{ fontWeight: "bold", textDecoration: "none", color: "var(--primary)" }}>Artispace</Link>
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          {hasBriefContext ? (
            <span style={{ fontSize: 13, background: "#f0fdf4", color: "#15803d", padding: "4px 10px", borderRadius: 20, border: "1px solid #bbf7d0" }}>
              ✓ Brief aktif
            </span>
          ) : (
            <Link href="/create-brief" style={{ fontSize: 13, background: "#fff7ed", color: "#c2410c", padding: "4px 10px", borderRadius: 20, border: "1px solid #fed7aa", textDecoration: "none" }}>
              ⚠ Buat Brief Dulu
            </Link>
          )}
        </div>
      </nav>

      {!hasBriefContext && (
        <div style={{ background: "#fff7ed", borderBottom: "1px solid #fed7aa", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div>
            <strong style={{ color: "#c2410c" }}>⚠ Brief tidak terhubung.</strong>
            <span style={{ color: "#78350f", marginLeft: 8, fontSize: 14 }}>
              Anda melihat profil tanpa brief aktif. Order tidak dapat dibuat.
            </span>
          </div>
          <Link href="/create-brief" style={{ flexShrink: 0, padding: "8px 16px", background: "#c2410c", color: "#fff", borderRadius: 8, textDecoration: "none", fontSize: 14, fontWeight: "bold" }}>
            Buat Brief
          </Link>
        </div>
      )}

      {orderError && (
        <div style={{ background: "#fee2e2", borderBottom: "1px solid #fca5a5", padding: "12px 24px", color: "#b91c1c", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span>❌ {orderError}</span>
          <button onClick={() => setOrderError(null)} style={{ background: "transparent", border: "none", color: "#b91c1c", cursor: "pointer", fontSize: 20, lineHeight: 1 }}>×</button>
        </div>
      )}

      <div style={{ padding: "48px 24px", maxWidth: 900, margin: "0 auto", minHeight: "100vh" }}>
        <div style={{ display: "flex", gap: 24, alignItems: "flex-start", marginBottom: 40 }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--primary)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, flexShrink: 0 }}>
            🎨
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: "0 0 8px 0", fontSize: 28 }}>{designer.profile?.full_name ?? "Nama tidak tersedia"}</h1>
            <div style={{ color: "var(--muted)", marginBottom: 12 }}>{designer.specialty}</div>
            <div style={{ display: "flex", gap: 16, fontSize: 14, flexWrap: "wrap" }}>
              <span>★ {designer.rating ?? "—"} ({designer.total_reviews ?? 0} ulasan)</span>
              {designer.profile?.location && <span>📍 {designer.profile.location}</span>}
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 32 }}>
          <div>
            <section style={{ marginBottom: 40 }}>
              <h2 style={{ fontSize: 20, marginBottom: 16 }}>Tentang</h2>
              <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>{designer.profile?.bio ?? "Belum ada bio."}</p>
            </section>

            <section>
              <h2 style={{ fontSize: 20, marginBottom: 16 }}>Portofolio</h2>
              {portfolios.length === 0 ? (
                <div style={{ color: "var(--muted)", padding: 20, border: "1px dashed #ddd", borderRadius: 8, textAlign: "center" }}>Belum ada karya.</div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  {portfolios.map(p => (
                    <div key={p.id} style={{ border: "1px solid #eee", borderRadius: 8, padding: 16 }}>
                      <div style={{ fontSize: 32, marginBottom: 12 }}>{p.image_url ? "🖼️" : "📁"}</div>
                      <h3 style={{ fontSize: 15, margin: "0 0 4px 0" }}>{p.title}</h3>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>{p.category}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div>
            <section style={{ background: "#fff", padding: 24, borderRadius: 12, border: "1px solid #eee", position: "sticky", top: 80 }}>
              <h2 style={{ fontSize: 18, marginBottom: 4 }}>Layanan Tersedia</h2>
              {hasBriefContext && (
                <p style={{ fontSize: 12, color: "#15803d", marginBottom: 16, marginTop: 4 }}>
                  Pilih layanan untuk membuat pesanan.
                </p>
              )}

              {services.length === 0 ? (
                <div style={{ color: "var(--muted)", fontSize: 14, padding: "20px 0" }}>Belum ada layanan aktif.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {services.map(s => {
                    const isOrdering = orderingServiceId === s.id;
                    const isDisabled = !hasBriefContext || orderingServiceId !== null;

                    return (
                      <div key={s.id} style={{ padding: 16, border: "1px solid #eee", borderRadius: 8 }}>
                        <h3 style={{ fontSize: 15, margin: "0 0 4px 0" }}>{s.service_name}</h3>
                        <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>{s.category}</div>

                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: 14 }}>
                          <span style={{ fontWeight: "bold" }}>
                            Rp {String(s.price ?? s.min_price ?? 0).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
                          </span>
                          <span style={{ color: "var(--muted)" }}>
                            {s.delivery_time ? `${s.delivery_time} hari` : "Hubungi desainer"}
                          </span>
                        </div>

                        {s.description && (
                          <div style={{ fontSize: 13, color: "#555", marginBottom: 14, lineHeight: 1.5 }}>
                            {s.description}
                          </div>
                        )}

                        {hasBriefContext ? (
                          <button
                            id={`order-btn-${s.id}`}
                            onClick={() => handleOrder(s.id)}
                            disabled={isDisabled}
                            style={{
                              width: "100%",
                              padding: "10px",
                              background: isOrdering ? "#6366f1" : isDisabled ? "#a1a1aa" : "var(--primary)",
                              color: "#fff",
                              border: "none",
                              borderRadius: 6,
                              cursor: isDisabled ? "not-allowed" : "pointer",
                              fontWeight: "bold",
                              fontSize: 14,
                              opacity: isDisabled && !isOrdering ? 0.6 : 1,
                            }}
                          >
                            {isOrdering ? "⏳ Memproses..." : "Pilih Layanan Ini"}
                          </button>
                        ) : (
                          <Link
                            href="/create-brief"
                            style={{ display: "block", textAlign: "center", textDecoration: "none", width: "100%", padding: "10px", background: "#f4f4f5", color: "#71717a", borderRadius: 6, fontSize: 13, border: "1px dashed #d4d4d8" }}
                          >
                            Buat Brief Dulu untuk Memesan
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
