"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import { useUserProfile } from "@/hooks/useUserProfile";

interface PortfolioPreview {
  id: string;
  title: string;
  image_url: string | null;
}

interface RecommendationResult {
  designer_id: string;
  user_id: string;
  full_name: string;
  specialty: string;
  rating: number;
  total_reviews: number;
  avatar_url: string | null;
  match_score: number;
  reason: string;
  price_match_status: "within_budget" | "slightly_above_budget" | "above_budget";
  portfolio_count: number;
  skills: string[];
  portfolio: PortfolioPreview[];
  matched_package: {
    id: string;
    service_name: string;
    category: string;
    min_price: number;
    max_price: number;
    description: string;
  };
}

function RecommendationContent() {
  const { profile, loading: userLoading } = useUserProfile();
  const searchParams = useSearchParams();
  const briefId = searchParams.get("briefId");

  const [designers, setDesigners] = useState<RecommendationResult[]>([]);
  const [briefTitle, setBriefTitle] = useState<string>("Loading brief...");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!briefId) {
      setError("Brief ID tidak ditemukan. Silakan buat brief terlebih dahulu.");
      setLoading(false);
      return;
    }

    const fetchRecommendations = async () => {
      try {
        const res = await fetch(`/api/ai/recommend-designers?briefId=${briefId}&limit=4`);
        const json = await res.json();
        
        if (!json.success) {
          throw new Error(json.error || "Gagal mengambil rekomendasi");
        }

        setDesigners(json.data);
        setBriefTitle(json.brief_title || "Brief Kamu");
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [briefId]);

  if (userLoading) return null;

  return (
    <div className="dash-layout">
      <Sidebar role={profile?.role ?? "client"} userName={profile?.fullName ?? "..."} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Rekomendasi AI 🤖</h1>
            <p className="dash-subtitle">Designer terbaik yang cocok dengan brief kamu.</p>
          </div>
          <Link href="/create-brief" className="btn-sm btn-sm-outline">
            Buat Brief Baru
          </Link>
        </div>

        {/* Brief context */}
        <div className="card" style={{ marginBottom: 24, background: "var(--orange-pale)", border: "1px solid rgba(244,103,26,0.2)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontSize: 32 }}>📋</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, color: "var(--dark)" }}>{briefTitle}</div>
              <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>
                {loading ? (
                  <span>AI sedang menganalisis designer terbaik...</span>
                ) : error ? (
                  <span style={{ color: "red" }}>Error: {error}</span>
                ) : (
                  <>AI menemukan <strong style={{ color: "var(--orange)" }}>{designers.length} designer</strong> yang cocok berdasarkan brief kamu</>
                )}
              </div>
            </div>
            {!loading && !error && (
              <div style={{ marginLeft: "auto", textAlign: "right" }}>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Analisis selesai</div>
                <div style={{ fontSize: 12, color: "var(--orange)", fontWeight: 600 }}>✓ Baru saja</div>
              </div>
            )}
          </div>
        </div>

        <div className="section-header">
          <h2 className="section-heading">Designer yang Direkomendasikan</h2>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>Diurutkan berdasarkan kecocokan</span>
        </div>

        {loading ? (
          <div style={{ padding: "40px 0", textAlign: "center", color: "var(--muted)" }}>
            <div style={{ fontSize: "2rem", marginBottom: 16 }}>🔍</div>
            Loading rekomendasi...
          </div>
        ) : error ? (
          <div className="card" style={{ textAlign: "center", padding: 40 }}>
            <p style={{ color: "red", marginBottom: 16 }}>{error}</p>
            <Link href="/create-brief" className="btn-sm btn-sm-primary">Kembali ke Buat Brief</Link>
          </div>
        ) : designers.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
            Tidak ada desainer yang cocok dengan kriteria brief kamu saat ini.
          </div>
        ) : (
          <div className="cards-grid">
            {designers.map((d) => {
              const formatPrice = (p: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(p);

              return (
                <div key={d.designer_id} className="designer-card">
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                    <div className="designer-avatar" style={{ marginBottom: 0 }}>
                      {d.avatar_url ? (
                        <img src={d.avatar_url} alt={d.full_name} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                      ) : (
                        "🎨"
                      )}
                    </div>
                    <div className="match-score" style={{ margin: 0, padding: "6px 12px" }}>
                      <div className="match-pct">{d.match_score}%</div>
                      <div className="match-label">Match</div>
                    </div>
                  </div>
                  
                  <div className="designer-name">{d.full_name}</div>
                  <div className="designer-specialty" style={{ marginBottom: 12 }}>{d.specialty}</div>
                  
                  {/* Service Package Box */}
                  <div style={{ background: "#f8f9fa", borderRadius: 8, padding: 12, marginBottom: 16, border: "1px solid #e9ecef" }}>
                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--orange)", marginBottom: 4 }}>Paket Rekomendasi</div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{d.matched_package.service_name}</div>
                    <div style={{ fontSize: 13, color: "var(--primary)", fontWeight: 600, marginTop: 4 }}>
                      {formatPrice(d.matched_package.min_price)} - {formatPrice(d.matched_package.max_price)}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6, display: "flex", gap: 6 }}>
                      {d.price_match_status === "within_budget" && <span style={{ color: "green" }}>✓ Sesuai budget</span>}
                      {d.price_match_status === "slightly_above_budget" && <span style={{ color: "#d97706" }}>⚠ Sedikit di atas budget</span>}
                      {d.price_match_status === "above_budget" && <span style={{ color: "red" }}>↑ Di atas budget</span>}
                    </div>
                  </div>

                  <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.5, marginBottom: 12 }}>
                    {d.reason}
                  </p>
                  
                  <div className="designer-skills">
                    {d.skills.slice(0, 4).map((s) => <span key={s} className="skill-tag">{s}</span>)}
                    {d.skills.length > 4 && <span className="skill-tag">+{d.skills.length - 4}</span>}
                  </div>

                  {/* Portfolio Preview */}
                  {d.portfolio.length > 0 && (
                    <div style={{ marginTop: 16, marginBottom: 16 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, color: "var(--muted)" }}>Portofolio ({d.portfolio_count}):</div>
                      <div style={{ display: "flex", gap: 8, overflow: "hidden" }}>
                        {d.portfolio.map(p => (
                          <div key={p.id} style={{ width: 60, height: 40, borderRadius: 4, background: "#eee", overflow: "hidden", flexShrink: 0 }}>
                            {p.image_url ? (
                              <img src={p.image_url} alt={p.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            ) : (
                              <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10 }}>No img</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="designer-meta" style={{ marginTop: "auto" }}>
                    <div>
                      <div className="designer-rating">★ {d.rating} ({d.total_reviews} ulasan)</div>
                    </div>
                    <Link href={`/designer/${d.designer_id}?briefId=${briefId}`} className="btn-sm btn-sm-primary">
                      Lihat Profil
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default function RecommendationPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <RecommendationContent />
    </Suspense>
  );
}
