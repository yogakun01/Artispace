"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/lib/supabase";

export default function CreateBriefPage() {
  const router = useRouter();
  const { profile, loading: profileLoading } = useUserProfile();
  
  const [loading, setLoading] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    title: "",
    description: "",
    style_preference: "",
    budget: "",
    timeline: "",
    category: "",
  });

  const [enhancedData, setEnhancedData] = useState<{
    enhanced_description: string;
    keywords: string[];
    suggested_skills: string[];
    complexity: string;
    _fallback?: boolean;
  } | null>(null);
  const [aiWarning, setAiWarning] = useState<string | null>(null);

  const handleEnhance = async () => {
    if (!form.title || !form.description || !form.category) {
      setError("Judul, Deskripsi, dan Kategori wajib diisi sebelum menggunakan AI.");
      return;
    }
    setError(null);
    setAiWarning(null);
    setIsEnhancing(true);

    try {
      // Clean budget string to number
      const budgetNum = parseInt(form.budget.replace(/\D/g, '')) || 0;

      const response = await fetch("/api/ai/enhance-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          budget: budgetNum
        })
      });

      const json = await response.json();
      if (!json.success) {
        throw new Error(json.error || "Gagal menghubungi Gemini AI.");
      }

      setEnhancedData(json.data);

      // Show warning if API used fallback (all models were overloaded)
      if (json.warning || json.data?._fallback) {
        setAiWarning(json.warning || "AI sedang sibuk. Hasil ini adalah fallback — coba enhance lagi nanti untuk hasil yang lebih baik.");
      }
    } catch (err: any) {
      setError("Gagal menghubungi AI: " + err.message + ". Anda tetap bisa mengisi brief secara manual.");
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleSave = async () => {
    if (!profile) {
      setError("Anda harus login untuk menyimpan brief.");
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      const budgetNum = parseInt(form.budget.replace(/\\D/g, '')) || 0;

      const { data, error: dbError } = await supabase
        .from('briefs')
        .insert({
          client_id: profile.id, // Using profile.id from the custom hook (maps to auth.users id)
          title: form.title,
          description: form.description,
          budget: budgetNum,
          timeline: form.timeline,
          category: form.category,
          style_preference: form.style_preference,
          status: 'open',
          
          // Inject AI data if enhanced
          ai_enhanced_description: enhancedData?.enhanced_description || null,
          ai_keywords: enhancedData?.keywords || [],
          ai_suggested_skills: enhancedData?.suggested_skills || [],
          ai_complexity: enhancedData?.complexity || null,
        })
        .select('id')
        .single();

      if (dbError) throw dbError;
      if (!data) throw new Error("Gagal menyimpan ke database.");

      // Redirect ke halaman rekomendasi dengan briefId
      router.push(`/recommendation?briefId=${data.id}`);

    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (profileLoading) return null;

  return (
    <div className="dash-layout">
      <Sidebar role={profile?.role ?? "client"} userName={profile?.fullName ?? "..."} />
      <main className="dash-content">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Buat Brief Desain</h1>
            <p className="dash-subtitle">Jelaskan kebutuhan desain kamu secara detail.</p>
          </div>
        </div>

        {error && (
          <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "12px 16px", borderRadius: 8, marginBottom: 20 }}>
            {error}
          </div>
        )}

        {aiWarning && (
          <div style={{ background: "#fffbeb", color: "#92400e", padding: "12px 16px", borderRadius: 8, marginBottom: 20, border: "1px solid #fde68a", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>⚠️ {aiWarning}</span>
            <button
              type="button"
              onClick={() => { setAiWarning(null); setEnhancedData(null); }}
              style={{ background: "transparent", border: "1px solid #92400e", color: "#92400e", padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontSize: 12, flexShrink: 0, marginLeft: 12 }}
            >
              Coba Lagi
            </button>
          </div>
        )}

        <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
          {/* Form Utama */}
          <div className="card brief-form" style={{ flex: 1 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              <div className="form-group">
                <label>Judul Proyek</label>
                <input
                  type="text"
                  placeholder="contoh: Desain Landing Page Klinik Kecantikan"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ marginTop: 20 }}>
                <label>Deskripsi Proyek</label>
                <textarea
                  placeholder="Jelaskan tujuan proyek, target audiens, dan kebutuhan desain secara detail..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                  style={{ minHeight: 140 }}
                />
              </div>

              <div className="form-group" style={{ marginTop: 20 }}>
                <label>Kategori Desain</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                >
                  <option value="">Pilih kategori...</option>
                  <option value="Desain Grafis">Desain Grafis</option>
                  <option value="UI/UX Design">UI/UX Design</option>
                  <option value="Web Design">Web Design</option>
                  <option value="Editing Gambar">Editing Gambar</option>
                  <option value="Animasi">Animasi</option>
                  <option value="Branding">Branding</option>
                </select>
              </div>

              <div className="form-group" style={{ marginTop: 20 }}>
                <label>Preferensi Gaya</label>
                <select
                  value={form.style_preference}
                  onChange={(e) => setForm({ ...form, style_preference: e.target.value })}
                >
                  <option value="">Pilih gaya desain...</option>
                  <option value="minimalist">Minimalist & Clean</option>
                  <option value="modern">Modern & Bold</option>
                  <option value="luxury">Luxury & Elegant</option>
                  <option value="playful">Playful & Fun</option>
                  <option value="corporate">Corporate & Professional</option>
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 20 }}>
                <div className="form-group">
                  <label>Anggaran (Rp)</label>
                  <input
                    type="text"
                    placeholder="contoh: 2000000"
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Timeline</label>
                  <select
                    value={form.timeline}
                    onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                  >
                    <option value="">Pilih timeline...</option>
                    <option value="1 Minggu">1 Minggu</option>
                    <option value="2 Minggu">2 Minggu</option>
                    <option value="1 Bulan">1 Bulan</option>
                    <option value="Fleksibel">Fleksibel</option>
                  </select>
                </div>
              </div>

              {!enhancedData && (
                <div style={{ marginTop: 28 }}>
                  <button 
                    type="button" 
                    className="btn-auth" 
                    style={{ width: "100%", background: "var(--dark)" }} 
                    onClick={handleEnhance} 
                    disabled={isEnhancing}
                  >
                    {isEnhancing ? "🤖 Menganalisis Brief..." : "🤖 Enhance dengan Gemini AI"}
                  </button>
                  <p style={{ fontSize: 12, color: "var(--muted)", textAlign: "center", marginTop: 12 }}>
                    AI akan merapikan deskripsi Anda dan mencarikan spesifikasi terbaik sebelum disimpan.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Kolom Preview AI */}
          {enhancedData && (
            <div className="card" style={{ flex: 1, border: "2px solid var(--orange)", background: "var(--orange-pale)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <span style={{ fontSize: 24 }}>✨</span>
                <h3 style={{ margin: 0, color: "var(--dark)" }}>Preview Hasil AI</h3>
              </div>
              
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--muted)", marginBottom: 4, display: "block" }}>
                  Deskripsi Disempurnakan
                </label>
                <textarea 
                  value={enhancedData.enhanced_description}
                  onChange={(e) => setEnhancedData({...enhancedData, enhanced_description: e.target.value})}
                  style={{ width: "100%", minHeight: 200, padding: 12, borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 14, lineHeight: 1.6 }}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--muted)", marginBottom: 4, display: "block" }}>
                  Kata Kunci Target
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {enhancedData.keywords.map(kw => (
                    <span key={kw} style={{ background: "white", padding: "4px 10px", borderRadius: 20, fontSize: 12, border: "1px solid #e2e8f0" }}>
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--muted)", marginBottom: 4, display: "block" }}>
                  Skill Desainer yang Dibutuhkan
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {enhancedData.suggested_skills.map(sk => (
                    <span key={sk} style={{ background: "var(--primary)", color: "white", padding: "4px 10px", borderRadius: 20, fontSize: 12 }}>
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <button 
                type="button" 
                className="btn-auth" 
                style={{ width: "100%" }} 
                onClick={handleSave} 
                disabled={loading}
              >
                {loading ? "Menyimpan..." : "Simpan & Cari Designer"}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
