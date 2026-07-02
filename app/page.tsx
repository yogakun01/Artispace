"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  useEffect(() => {
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });

    reveals.forEach(el => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <nav>
        <Link href="/" className="logo">
          <Image src="/logo-artispace.jpg" alt="Artispace" width={36} height={36} style={{ borderRadius: 8, objectFit: 'contain', width: 'auto' }} />
          Artispace
        </Link>
        <ul className="nav-links">
          <li><Link href="#how">Cara Kerja</Link></li>
          <li><Link href="#pages">Fitur</Link></li>
          <li><Link href="#pricing">Harga</Link></li>
          <li><Link href="/explore">Explore Designer</Link></li>
        </ul>
        <div className="nav-actions">
          <Link href="/login" className="btn-ghost">Login</Link>
          <Link href="/register" className="btn-primary">Sign Up</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-badge">
          <span className="badge-dot"></span> Platform AI untuk Desainer & Klien
        </div>
        <h1>
          Temukan <span className="accent">Designer Terbaik</span> untuk Proyek Kamu
        </h1>
        <p>
          Hubungkan ide kreatifmu dengan desainer kami dalam hitungan menit —
          ditenagai AI yang mencocokkan kebutuhan proyekmu secara cerdas.
        </p>
        <div className="hero-ctas">
          <Link href="/register" className="btn-primary btn-large">Mulai Sekarang</Link>
          <Link href="#how" className="btn-outline-large">Lihat Cara Kerja</Link>
        </div>
        <div className="hero-stats">
          <div className="stat">
            <div className="stat-num">500+</div>
            <div className="stat-label">Designer Terverifikasi</div>
          </div>
          <div className="stat-divider"></div>
          <div className="stat">
            <div className="stat-num">1.2k</div>
            <div className="stat-label">Proyek Selesai</div>
          </div>
          <div className="stat-divider"></div>
          <div className="stat">
            <div className="stat-num">98%</div>
            <div className="stat-label">Klien Puas</div>
          </div>
        </div>

        <div className="hero-card c1">
          <div className="card-avatar">🎨</div>
          <div className="card-name">Rina Pratiwi</div>
          <div className="card-role">UI/UX Designer</div>
          <div className="card-stars">★★★★★</div>
        </div>
        <div className="hero-card c2">
          <div className="card-match">94%</div>
          <div className="card-sub">AI Match Score</div>
          <div style={{ marginTop: "6px", fontSize: "12px", color: "var(--muted)" }}>
            Cocok dengan brief kamu
          </div>
        </div>
        <div className="hero-card c3">
          <div
            className="card-name"
            style={{ fontSize: "12px", color: "var(--muted)", marginBottom: "4px" }}
          >
            Brief terkirim ✓
          </div>
          <div className="card-name">Rekomendasi AI siap</div>
          <div className="card-role">3 designer ditemukan</div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section-how" id="how">
        <div className="section-label">Cara Kerja</div>
        <h2 className="section-title">Bagaimana cara kerjanya?</h2>
        <p className="section-sub">
          Cuma perlu tiga langkah simple untuk memulai proyek desain kamu.
        </p>

        <div className="steps-grid reveal">
          <div className="step-card" data-num="01">
            <div className="step-icon">
              <svg viewBox="0 0 24 24">
                <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div className="step-title">Buat Brief</div>
            <div className="step-desc">
              Jelaskan proyek yang akan kamu kerjakan — tujuan, gaya, anggaran, dan
              timeline. Makin detail, makin tepat rekomendasinya.
            </div>
          </div>
          <div className="step-card" data-num="02">
            <div className="step-icon">
              <svg viewBox="0 0 24 24">
                <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div className="step-title">Dapatkan Rekomendasi</div>
            <div className="step-desc">
              AI kami mencocokkan proyekmu dengan desainer yang paling tepat berdasarkan
              skill, style, dan pengalaman relevan.
            </div>
          </div>
          <div className="step-card" data-num="03">
            <div className="step-icon">
              <svg viewBox="0 0 24 24">
                <path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="step-title">Mulai Project</div>
            <div className="step-desc">
              Kamu dapat langsung memulai proyek dengan menghubungi desainer yang
              telah kamu pilih melalui workspace kolaborasi.
            </div>
          </div>
        </div>
      </section>

      {/* PAGES / FEATURES OVERVIEW */}
      <section className="section-pages" id="pages">
        <div className="section-label">Fitur Platform</div>
        <h2 className="section-title">Semua yang kamu butuhkan</h2>
        <p className="section-sub">
          Artispace dirancang untuk semua pengguna — klien, desainer, maupun
          pengunjung baru.
        </p>

        <div className="pages-grid reveal">
          <div className="pages-col">
            <div className="col-header">
              <span className="col-badge public">Public</span>
              <span style={{ fontSize: "13px", color: "var(--muted)" }}>
                Tanpa login
              </span>
            </div>
            <ul className="pages-list">
              <li>
                <span className="page-icon">🏠</span>
                <span className="page-name">Landing Page</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li><span className="page-icon">🔍</span><span className="page-name">Explore Designers</span></li>
              <li>
                <span className="page-icon">👤</span>
                <span className="page-name">Designer Profile</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li><span className="page-icon">📖</span><span className="page-name">About Us</span></li>
              <li><span className="page-icon">⚙️</span><span className="page-name">How It Works</span></li>
              <li><span className="page-icon">❓</span><span className="page-name">FAQ</span></li>
              <li>
                <span className="page-icon">🔐</span>
                <span className="page-name">Login</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li>
                <span className="page-icon">✍️</span>
                <span className="page-name">Register</span>
                <span className="page-mvp">MVP</span>
              </li>
            </ul>
          </div>

          <div className="pages-col">
            <div className="col-header">
              <span className="col-badge client">Client</span>
              <span style={{ fontSize: "13px", color: "var(--muted)" }}>
                Setelah login
              </span>
            </div>
            <ul className="pages-list">
              <li>
                <span className="page-icon">📊</span>
                <span className="page-name">Client Dashboard</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li>
                <span className="page-icon">📝</span>
                <span className="page-name">Create Brief</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li>
                <span className="page-icon">🤖</span>
                <span className="page-name">AI Recommendation</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li>
                <span className="page-icon">💼</span>
                <span className="page-name">Project Workspace</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li>
                <span className="page-icon">💬</span>
                <span className="page-name">Messages / Chat</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li><span className="page-icon">📁</span><span className="page-name">Project History</span></li>
              <li><span className="page-icon">🔔</span><span className="page-name">Notifications</span></li>
              <li>
                <span className="page-icon">⚙️</span>
                <span className="page-name">Account Settings</span>
                <span className="page-mvp">MVP</span>
              </li>
            </ul>
          </div>

          <div className="pages-col">
            <div className="col-header">
              <span className="col-badge designer">Designer</span>
              <span style={{ fontSize: "13px", color: "var(--muted)" }}>
                Role khusus
              </span>
            </div>
            <ul className="pages-list">
              <li>
                <span className="page-icon">📊</span>
                <span className="page-name">Designer Dashboard</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li>
                <span className="page-icon">🎨</span>
                <span className="page-name">Designer Profile</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li>
                <span className="page-icon">🖼️</span>
                <span className="page-name">Portfolio Management</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li><span className="page-icon">📨</span><span className="page-name">Project Invitations</span></li>
              <li>
                <span className="page-icon">💼</span>
                <span className="page-name">Project Workspace</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li>
                <span className="page-icon">💬</span>
                <span className="page-name">Messages / Chat</span>
                <span className="page-mvp">MVP</span>
              </li>
              <li><span className="page-icon">🔔</span><span className="page-name">Notifications</span></li>
              <li>
                <span className="page-icon">⚙️</span>
                <span className="page-name">Account Settings</span>
                <span className="page-mvp">MVP</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* PRICING / DISKON & MEMBER */}
      <section className="section-pricing" id="pricing">
        <div className="section-label">Diskon &amp; Member</div>
        <h2 className="section-title">Pilih Paket yang Tepat</h2>
        <p className="section-sub">
          Mulai gratis, upgrade kapan saja. Semua paket memberikan akses ke AI matching.
        </p>

        <div className="pricing-grid reveal">
          {/* FREE */}
          <div className="pricing-card">
            <div className="pricing-tier">Gratis</div>
            <div className="pricing-price">Rp 0<span>/bulan</span></div>
            <div className="pricing-desc">Untuk kamu yang baru mulai menjelajahi platform.</div>
            <ul className="pricing-features">
              <li><span className="feat-check">✓</span> 1 Brief aktif</li>
              <li><span className="feat-check">✓</span> 3 Rekomendasi AI/bulan</li>
              <li><span className="feat-check">✓</span> Akses Explore Designer</li>
              <li><span className="feat-x">✗</span> Priority matching</li>
              <li><span className="feat-x">✗</span> Chat langsung</li>
            </ul>
            <Link href="/register" className="pricing-btn pricing-btn-outline">Mulai Gratis</Link>
          </div>

          {/* PRO — RECOMMENDED */}
          <div className="pricing-card pricing-card-featured">
            <div className="pricing-badge">⭐ Terpopuler</div>
            <div className="pricing-tier" style={{ color: 'white' }}>Pro</div>
            <div className="pricing-price" style={{ color: 'white' }}>Rp 99k<span>/bulan</span></div>
            <div className="pricing-desc" style={{ color: 'rgba(255,255,255,0.7)' }}>Ideal untuk klien aktif &amp; desainer profesional.</div>
            <ul className="pricing-features">
              <li><span className="feat-check">✓</span> 10 Brief aktif</li>
              <li><span className="feat-check">✓</span> Rekomendasi AI tak terbatas</li>
              <li><span className="feat-check">✓</span> Priority matching</li>
              <li><span className="feat-check">✓</span> Chat langsung</li>
              <li><span className="feat-check">✓</span> Diskon 15% per proyek</li>
            </ul>
            <Link href="/register" className="pricing-btn pricing-btn-primary">Mulai Pro</Link>
          </div>

          {/* PREMIUM */}
          <div className="pricing-card">
            <div className="pricing-tier">Premium</div>
            <div className="pricing-price">Rp 249k<span>/bulan</span></div>
            <div className="pricing-desc">Untuk agency &amp; bisnis dengan proyek skala besar.</div>
            <ul className="pricing-features">
              <li><span className="feat-check">✓</span> Brief tak terbatas</li>
              <li><span className="feat-check">✓</span> AI matching eksklusif</li>
              <li><span className="feat-check">✓</span> Dedicated account manager</li>
              <li><span className="feat-check">✓</span> Diskon 30% per proyek</li>
              <li><span className="feat-check">✓</span> Laporan analitik proyek</li>
            </ul>
            <Link href="/register" className="pricing-btn pricing-btn-outline">Mulai Premium</Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-cta">
        <h2 className="cta-title">Siap memulai<br />proyek pertamamu?</h2>
        <p className="cta-sub">Daftar gratis dan temukan desainer terbaikmu hari ini.</p>
        <div className="cta-actions">
          <Link href="/register" className="btn-primary btn-large">Daftar Gratis</Link>
          <Link href="/explore" className="btn-outline-large">Jelajahi Designer</Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Image src="/logo-artispace.jpg" alt="Artispace" width={28} height={28} style={{ borderRadius: 6, objectFit: 'contain', width: 'auto' }} />
          <div className="footer-logo">Artispace</div>
        </div>
        <div className="footer-links">
          <Link href="/#how">Cara Kerja</Link>
          <Link href="/#pages">Fitur</Link>
          <Link href="/#pricing">Harga</Link>
          <Link href="/explore">Explore</Link>
          <Link href="/login">Login</Link>
          <Link href="/register">Daftar</Link>
        </div>
        <div className="footer-copy">© 2026 Artispace. All rights reserved.</div>
      </footer>
    </>
  );
}
