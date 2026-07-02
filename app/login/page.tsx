"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

const friendlyError = (msg: string): string => {
  if (msg.includes("Invalid login credentials")) return "Email atau kata sandi salah. Silakan coba lagi.";
  if (msg.includes("Email not confirmed")) return "Email belum dikonfirmasi. Cek inbox kamu dan klik link verifikasi.";
  if (msg.includes("User not found")) return "Akun tidak ditemukan. Silakan daftar terlebih dahulu.";
  if (msg.includes("Too many requests")) return "Terlalu banyak percobaan login. Tunggu sebentar lalu coba lagi.";
  if (msg.includes("Network")) return "Gagal terhubung ke server. Periksa koneksi internet kamu.";
  return "Terjadi kesalahan. Silakan coba beberapa saat lagi.";
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setError(friendlyError(signInError.message));
      setLoading(false);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
        
      console.log("USER ID:", user.id);
      console.log("PROFILE YANG DIBACA:", profile);
      console.log("ROLE YANG DIBACA:", profile?.role);
      console.log("ERROR BACA PROFILE:", profileError);

      if (profile?.role === "designer") {
        router.push("/designer/dashboard");
      } else {
        router.push("/dashboard");
      }
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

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
          <h1 className="auth-title">Selamat datang</h1>
          <p className="auth-sub">Masuk ke akun kamu untuk melanjutkan</p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleLogin} className="auth-form">
            <div className="form-group">
              <label>Email</label>
              <div className="input-wrap">
                <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/>
                </svg>
                <input
                  type="email"
                  placeholder="email@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Kata Sandi</label>
              <div className="input-wrap">
                <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  type="password"
                  placeholder="Masukkan kata sandi kamu"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
              <div className="forgot-wrap">
                <Link href="/forgot-password" className="forgot-link">Lupa kata sandi?</Link>
              </div>
            </div>

            <button type="submit" className="btn-auth" disabled={loading}>
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <div className="auth-divider"><span>Atau lanjutkan dengan</span></div>

          <button type="button" className="btn-google" onClick={handleGoogleLogin}>
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Google
          </button>

          <p className="auth-switch">
            Tidak punya akun? <Link href="/register" className="auth-link">Daftar</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
