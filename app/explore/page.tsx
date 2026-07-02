"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

interface Designer {
  id: string;
  specialty: string | null;
  rating: number | null;
  total_reviews: number | null;
  hourly_rate: number | null;
  skills: string[];
  profile: { full_name: string; location: string | null } | null;
}

export default function ExplorePage() {
  const [designers, setDesigners] = useState<Designer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterSpec, setFilterSpec] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Soft auth check — never logs out, just checks if session exists
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session);
    });

    // Load designers from Supabase
    const loadDesigners = async () => {
      const { data, error } = await supabase
        .from("designers")
        .select(`
          id, specialty, rating, total_reviews, hourly_rate, skills,
          profile:profiles!user_id(full_name, location)
        `)
        .eq("availability", true)
        .order("rating", { ascending: false });

      if (error) {
        console.error("Explore fetch error:", error);
      } else if (data) {
        setDesigners(data as unknown as Designer[]);
      }
      setLoading(false);
    };
    loadDesigners();
  }, []);

  const filtered = designers.filter((d) => {
    const name = d.profile?.full_name?.toLowerCase() ?? "";
    const spec = d.specialty?.toLowerCase() ?? "";
    const matchSearch = name.includes(search.toLowerCase()) || spec.includes(search.toLowerCase());
    const matchSpec = !filterSpec || spec.includes(filterSpec.toLowerCase());
    return matchSearch && matchSpec;
  });

  return (
    <>
      <nav>
        <Link href="/" className="logo">
          <Image src="/logo-artispace.jpg" alt="Artispace" width={34} height={34} style={{ borderRadius: 8, objectFit: 'contain', width: 'auto' }} />
          Artispace
        </Link>
        <ul className="nav-links">
          <li><Link href="/#how">Cara Kerja</Link></li>
          <li><Link href="/explore">Explore</Link></li>
        </ul>
        <div className="nav-actions">
          {isLoggedIn ? (
            <Link href="/dashboard" className="btn-ghost">Dashboard</Link>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">Login</Link>
              <Link href="/register" className="btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </nav>

      <div style={{ paddingTop: 80, minHeight: "100vh", background: "var(--cream)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px" }}>
          <div style={{ marginBottom: 36 }}>
            <div className="section-label">Platform</div>
            <h1 className="section-title" style={{ textAlign: "left" }}>Explore Designer</h1>
            <p style={{ color: "var(--muted)", fontSize: 16, marginTop: 8 }}>
              Temukan designer terbaik yang cocok untuk proyekmu.
            </p>
          </div>

          <div className="explore-filters">
            <div className="search-bar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                placeholder="Cari designer atau spesialisasi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="filter-select" value={filterSpec} onChange={(e) => setFilterSpec(e.target.value)}>
              <option value="">Semua Spesialisasi</option>
              <option value="ui">UI/UX Design</option>
              <option value="brand">Branding</option>
              <option value="web">Web Design</option>
              <option value="ilustras">Ilustrasi</option>
              <option value="motion">Motion</option>
            </select>
          </div>

          {loading ? (
            <div className="cards-grid">
              {[1,2,3,4].map(i => (
                <div key={i} className="designer-card">
                  <div className="skeleton" style={{ width: 64, height: 64, borderRadius: '50%', marginBottom: 12 }} />
                  <div className="skeleton skeleton-row" style={{ marginBottom: 8 }} />
                  <div className="skeleton skeleton-row" style={{ width: '60%' }} />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <div className="empty-state-title">
                {designers.length === 0 ? "Belum ada designer terdaftar" : "Tidak ditemukan"}
              </div>
              <div className="empty-state-desc">
                {designers.length === 0
                  ? "Designer akan muncul di sini setelah bergabung."
                  : "Coba kata kunci yang berbeda."}
              </div>
            </div>
          ) : (
            <div className="cards-grid">
              {filtered.map((d) => (
                <div key={d.id} className="designer-card">
                  <div className="designer-avatar">
                    {(d.profile?.full_name ?? "?")[0]}
                  </div>
                  <div className="designer-name">{d.profile?.full_name ?? "Designer"}</div>
                  <div className="designer-specialty">{d.specialty ?? "Designer"}</div>
                  {d.profile?.location && (
                    <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>
                      📍 {d.profile.location}
                    </div>
                  )}
                  <div className="designer-skills">
                    {(d.skills ?? []).slice(0, 3).map((s) => (
                      <span key={s} className="skill-tag">{s}</span>
                    ))}
                  </div>
                  <div className="designer-meta">
                    <div>
                      {d.rating ? (
                        <div className="designer-rating">★ {d.rating.toFixed(1)} ({d.total_reviews ?? 0})</div>
                      ) : (
                        <div className="designer-rating" style={{ color: "var(--muted)" }}>Baru</div>
                      )}
                      {d.hourly_rate ? (
                        <div className="designer-rate">Rp {d.hourly_rate.toLocaleString("id-ID")}/jt</div>
                      ) : null}
                    </div>
                    <Link href={`/designer/${d.id}`} className="btn-sm btn-sm-primary">Profil</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
