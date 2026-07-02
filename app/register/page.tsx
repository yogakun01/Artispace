"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Role = "client" | "designer";
type Step = "role" | "form" | "verify";

const friendlyError = (msg: string): string => {
  if (msg.includes("already registered") || msg.includes("User already registered")) return "Email ini sudah terdaftar. Silakan login.";
  if (msg.includes("Password should be")) return "Kata sandi harus minimal 8 karakter.";
  if (msg.includes("invalid email") || msg.includes("Invalid email")) return "Format email tidak valid.";
  if (msg.includes("Network")) return "Gagal terhubung ke server. Periksa koneksi internet kamu.";
  return `Terjadi kesalahan internal: ${msg}`;
};

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("role");
  const [role, setRole] = useState<Role>("client");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Per-field errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!fullName.trim()) newErrors.fullName = "Nama lengkap wajib diisi.";
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.email = "Format email tidak valid.";
    if (password.length < 8) newErrors.password = "Kata sandi harus minimal 8 karakter.";
    if (password !== confirmPassword) newErrors.confirmPassword = "Kata sandi tidak cocok.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setErrors({});

    console.log("ROLE YANG AKAN DISIMPAN:", role);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role } },
    });

    if (signUpError) {
      setErrors({ form: friendlyError(signUpError.message) });
      setLoading(false);
      return;
    }

    if (data.user) {
      // Explicit upsert into profiles (Tugas 1 audit requiremenet)
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: data.user.id,
        role: role,
        full_name: fullName,
      }, { onConflict: 'id' });
      
      console.log("PROFILE TERSIMPAN:", { 
        id: data.user.id, 
        role: role 
      });
      console.log("ERROR SIMPAN PROFILE:", profileError);
      
      // Upsert into designers as well if role designer
      if (role === "designer") {
        await supabase.from('designers').upsert({
          user_id: data.user.id,
          availability: true,
          rating: 0,
          total_reviews: 0
        }, { onConflict: 'user_id' });
      }
    }

    if (data.user && data.session) {
      // Email confirmation is OFF → session created immediately
      router.push(role === "designer" ? "/dashboard" : "/dashboard");
    } else {
      // Email confirmation is ON → show verify screen
      setStep("verify");
    }
    setLoading(false);
  };

  if (step === "verify") {
    return (
      <div className="auth-page">
        <nav className="auth-nav">
          <Link href="/" className="logo">
            <Image src="/logo-artispace.jpg" alt="Artispace" width={34} height={34} style={{ borderRadius: 8, objectFit: 'contain', width: 'auto' }} />
            Artispace
          </Link>
        </nav>
        <main className="auth-main">
          <div className="auth-card" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>📧</div>
            <h1 className="auth-title">Cek email kamu</h1>
            <p className="auth-sub" style={{ marginBottom: 24 }}>
              Kami telah mengirim link verifikasi ke <strong>{email}</strong>.<br />
              Klik link di email untuk mengaktifkan akun.
            </p>
            <Link href="/login" className="btn-auth" style={{ textDecoration: "none", display: "block" }}>
              Kembali ke Login
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <nav className="auth-nav">
        <Link href="/" className="logo">
          <Image src="/logo-artispace.jpg" alt="Artispace" width={34} height={34} style={{ borderRadius: 8, objectFit: 'contain', width: 'auto' }} />
          Artispace
        </Link>
      </nav>

      <main className="auth-main">
        <div className="auth-card">
          <h1 className="auth-title">Buat akun kamu</h1>
          <p className="auth-sub">
            Bergabunglah dengan ribuan{" "}
            <span style={{ color: "var(--orange)" }}>klien dan desainer</span>.
          </p>

          {step === "role" ? (
            <div className="role-selector">
              <p className="role-label">Saya ingin bergabung sebagai...</p>

              <button type="button" className={`role-card ${role === "client" ? "selected" : ""}`}
                onClick={() => { setRole("client"); setStep("form"); }}>
                <div className="role-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="2" y="7" width="20" height="14" rx="2"/>
                    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
                  </svg>
                </div>
                <div className="role-info">
                  <div className="role-name">Client</div>
                  <div className="role-desc">Saya sedang mencari desainer untuk proyek saya.</div>
                </div>
              </button>

              <button type="button" className={`role-card ${role === "designer" ? "selected" : ""}`}
                onClick={() => { setRole("designer"); setStep("form"); }}>
                <div className="role-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                  </svg>
                </div>
                <div className="role-info">
                  <div className="role-name">Designer</div>
                  <div className="role-desc">Saya seorang desainer yang sedang mencari proyek.</div>
                </div>
              </button>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="auth-form" noValidate>
              {errors.form && <div className="auth-error">{errors.form}</div>}

              <div className="form-group">
                <label>Nama Lengkap</label>
                <div className="input-wrap">
                  <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                  </svg>
                  <input type="text" placeholder="Masukkan nama lengkap"
                    value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" />
                </div>
                {errors.fullName && <p className="field-error">{errors.fullName}</p>}
              </div>

              <div className="form-group">
                <label>Email</label>
                <div className="input-wrap">
                  <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/>
                  </svg>
                  <input type="email" placeholder="email@gmail.com"
                    value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                </div>
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>

              <div className="form-group">
                <label>Kata Sandi</label>
                <div className="input-wrap">
                  <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  <input type="password" placeholder="Minimal 8 karakter"
                    value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
                </div>
                {errors.password && <p className="field-error">{errors.password}</p>}
              </div>

              <div className="form-group">
                <label>Konfirmasi Kata Sandi</label>
                <div className="input-wrap">
                  <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  <input type="password" placeholder="Ulangi kata sandi"
                    value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" />
                </div>
                {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
              </div>

              <div className="role-indicator">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16">
                  <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
                </svg>
                <span>Join sebagai: <strong>{role === "client" ? "Klien" : "Designer"}</strong></span>
                <button type="button" className="change-role-btn" onClick={() => setStep("role")}>Ubah</button>
              </div>

              <button type="submit" className="btn-auth" disabled={loading}>
                {loading ? "Memproses..." : "Buat Akun"}
              </button>
            </form>
          )}

          <p className="auth-switch">
            Sudah punya akun? <Link href="/login" className="auth-link">Masuk</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
