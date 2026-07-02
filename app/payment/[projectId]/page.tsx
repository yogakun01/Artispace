/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";

interface Project {
  id: string;
  title: string;
  status: string;
  client_id: string;
  designer_id: string;
  designer: { user_id: string; hourly_rate: number | null; specialty: string | null } | null;
  brief: { price: number | null } | null;
}

interface Payment {
  id: string;
  project_id: string;
  amount: number;
  method: string;
  status: string;
  va_number: string | null;
  created_at: string;
}

const METHODS = [
  { id: "bca",   icon: "🏦", name: "BCA Virtual Account",     desc: "Bayar via ATM, m-BCA, atau internet banking" },
  { id: "bri",   icon: "🏦", name: "BRI Virtual Account",     desc: "Bayar via ATM, BRImo, atau internet banking" },
  { id: "mandiri",icon:"🏦", name: "Mandiri Virtual Account", desc: "Bayar via ATM, Livin, atau internet banking" },
  { id: "gopay", icon: "💚", name: "GoPay",                   desc: "Bayar langsung dari aplikasi Gojek / GoPay" },
  { id: "ovo",   icon: "💜", name: "OVO",                     desc: "Bayar langsung dari aplikasi OVO" },
  { id: "qris",  icon: "📷", name: "QRIS",                    desc: "Scan QR dari aplikasi dompet digital apapun" },
];

const FEE_PCT = 0.029; // 2.9% platform fee
const TAX_PCT = 0.11;  // 11% PPN

function formatRp(n: number) {
  return "Rp " + Math.round(n).toLocaleString("id-ID");
}

function generateVA(bank: string) {
  const prefix: Record<string, string> = { bca: "880", bri: "77029", mandiri: "89009" };
  return (prefix[bank] ?? "88") + Math.floor(Math.random() * 9_000_000_000 + 1_000_000_000).toString();
}

export default function PaymentPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();

  const [userName, setUserName] = useState("...");
  const [userRole, setUserRole] = useState<"client" | "designer">("client");
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<"method" | "confirm" | "waiting" | "success">("method");
  const [selectedMethod, setSelectedMethod] = useState("bca");
  const [paying, setPaying] = useState(false);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(24 * 60 * 60); // 24 jam dalam detik

  // Timer countdown
  useEffect(() => {
    if (step !== "waiting") return;
    const t = setInterval(() => setTimeLeft(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [step]);

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600).toString().padStart(2, "0");
    const m = Math.floor((secs % 3600) / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }

    const [profileRes, projectRes] = await Promise.all([
      supabase.from("profiles").select("full_name, role").eq("id", user.id).single(),
      supabase.from("projects")
        .select("id,title,status,client_id,designer_id,designer:designer_id(user_id,hourly_rate,specialty),brief:brief_id(price)")
        .eq("id", projectId)
        .single(),
    ]);

    if (profileRes.data) {
      setUserName(profileRes.data.full_name);
      setUserRole(profileRes.data.role === "designer" ? "designer" : "client");
    }
    if (projectRes.data) setProject(projectRes.data as any);

    // Cek apakah sudah ada payment yang berhasil
    const { data: existingPayment } = await supabase
      .from("payments")
      .select("*")
      .eq("project_id", projectId)
      .eq("status", "paid")
      .single();

    if (existingPayment) {
      setPayment(existingPayment as Payment);
      setStep("success");
    }

    setLoading(false);
  }, [projectId, router]);

  useEffect(() => { load(); }, [load]);

  const projectPrice = project?.brief?.price ?? (project?.designer?.hourly_rate ? project.designer.hourly_rate * 10 : 500_000);
  const platformFee  = projectPrice * FEE_PCT;
  const tax          = projectPrice * TAX_PCT;
  const total        = projectPrice + platformFee + tax;

  const handlePay = async () => {
    setPaying(true);
    const needsVA = ["bca", "bri", "mandiri"].includes(selectedMethod);
    const va = needsVA ? generateVA(selectedMethod) : null;

    // Simpan ke Supabase
    const { data: newPayment, error } = await supabase
      .from("payments")
      .insert({
        project_id: projectId,
        amount: Math.round(total),
        method: selectedMethod,
        status: needsVA ? "pending" : "paid",
        va_number: va,
      })
      .select()
      .single();

    if (error) {
      console.error("Payment error:", error);
      setPaying(false);
      return;
    }

    setPayment(newPayment as Payment);

    if (needsVA) {
      setTimeLeft(24 * 60 * 60);
      setStep("waiting");
    } else {
      // GoPay / OVO / QRIS → langsung berhasil (simulasi)
      await supabase.from("payments").update({ status: "paid" }).eq("id", newPayment.id);
      setStep("success");
    }
    setPaying(false);
  };

  const handleCopy = () => {
    if (payment?.va_number) {
      navigator.clipboard.writeText(payment.va_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const simulateConfirm = async () => {
    if (!payment) return;
    setPaying(true);
    await supabase.from("payments").update({ status: "paid" }).eq("id", payment.id);
    setTimeout(() => { setPaying(false); setStep("success"); }, 1200);
  };

  if (loading) {
    return (
      <div className="dash-layout">
        <Sidebar role={userRole} userName={userName} />
        <main className="dash-content">
          <div className="skeleton" style={{ height: 48, width: 300, marginBottom: 24 }} />
          <div className="payment-layout">
            <div className="skeleton" style={{ height: 480, borderRadius: 20 }} />
            <div className="skeleton" style={{ height: 360, borderRadius: 20 }} />
          </div>
        </main>
      </div>
    );
  }

  if (step === "success") {
    return (
      <div className="dash-layout">
        <Sidebar role={userRole} userName={userName} />
        <main className="dash-content" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="pay-success">
            <div className="pay-success-icon">🎉</div>
            <div className="pay-success-title">Pembayaran Berhasil!</div>
            <div className="pay-success-desc">
              Proyek <strong>{project?.title || "kamu"}</strong> telah dikonfirmasi.
              Designer akan segera memulai pengerjaan. Pantau perkembangannya di halaman Proyek.
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/projects" className="btn-sm btn-sm-primary">
                📁 Lihat Proyek
              </Link>
              <Link href="/dashboard" className="btn-sm btn-sm-outline">
                🏠 Kembali ke Dashboard
              </Link>
            </div>
            {payment && (
              <div style={{ marginTop: 32, padding: "16px 20px", background: "#F9F3EE", borderRadius: 12, textAlign: "left" }}>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>ID Transaksi</div>
                <div style={{ fontFamily: "monospace", fontSize: 13, color: "var(--dark)", wordBreak: "break-all" }}>{payment.id}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 12, marginBottom: 4 }}>Total Dibayar</div>
                <div style={{ fontWeight: 700, color: "var(--orange)", fontSize: 20 }}>{formatRp(payment.amount)}</div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  if (step === "waiting") {
    return (
      <div className="dash-layout">
        <Sidebar role={userRole} userName={userName} />
        <main className="dash-content" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="pay-success" style={{ maxWidth: 520 }}>
            <div className="pay-success-icon">⏳</div>
            <div className="pay-success-title">Menunggu Pembayaran</div>
            <div className="pay-success-desc">
              Selesaikan pembayaran sebelum batas waktu berakhir.
            </div>

            <div className="pay-timer" style={{ justifyContent: "center" }}>
              <span className="pay-timer-icon">⏱️</span>
              <div>
                <div className="pay-timer-text">Batas waktu pembayaran</div>
                <div className="pay-timer-count">{formatTime(timeLeft)}</div>
              </div>
            </div>

            <div className="va-detail">
              <div className="va-label">Nomor Virtual Account {METHODS.find(m => m.id === selectedMethod)?.name}</div>
              <div className="va-number">
                {payment?.va_number ?? "-"}
                <button className="va-copy-btn" onClick={handleCopy}>
                  {copied ? "✅ Tersalin!" : "📋 Salin"}
                </button>
              </div>
              <div style={{ marginTop: 12, fontSize: 13, color: "var(--muted)" }}>
                Jumlah yang harus dibayar: <strong style={{ color: "var(--orange)" }}>{formatRp(total)}</strong>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="btn-pay" style={{ maxWidth: 240 }} onClick={simulateConfirm} disabled={paying}>
                {paying ? "Memverifikasi..." : "✅ Saya sudah bayar"}
              </button>
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 16 }}>
              Butuh bantuan? <Link href="/messages" style={{ color: "var(--orange)" }}>Hubungi tim Artispace</Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dash-layout">
      <Sidebar role={userRole} userName={userName} />
      <main className="dash-content">
        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--muted)", marginBottom: 28 }}>
          <Link href="/projects" style={{ color: "var(--muted)", textDecoration: "none" }}>Proyek</Link>
          <span>/</span>
          <span style={{ color: "var(--dark)", fontWeight: 600 }}>Pembayaran</span>
        </div>

        <h1 className="dash-title" style={{ marginBottom: 8 }}>Pembayaran Proyek</h1>
        <p className="dash-subtitle" style={{ marginBottom: 32 }}>
          {project?.title ?? "Proyek Artispace"}
        </p>

        {/* Step Indicator */}
        <div className="pay-steps">
          <div className={`pay-step ${step === "method" ? "active" : "done"}`}>
            <div className="pay-step-num">{step === "method" ? "1" : "✓"}</div>
            <span>Metode</span>
          </div>
          <div className="pay-step-line" />
          <div className={`pay-step ${step === "confirm" ? "active" : step === "method" ? "" : "done"}`}>
            <div className="pay-step-num">2</div>
            <span>Konfirmasi</span>
          </div>
          <div className="pay-step-line" />
          <div className="pay-step">
            <div className="pay-step-num">3</div>
            <span>Selesai</span>
          </div>
        </div>

        <div className="payment-layout">
          {/* LEFT COLUMN */}
          <div>
            {step === "method" && (
              <>
                <h2 className="payment-section-title">Pilih Metode Pembayaran</h2>
                <div className="pay-method-grid">
                  {METHODS.map(m => (
                    <div
                      key={m.id}
                      className={`pay-method-card${selectedMethod === m.id ? " selected" : ""}`}
                      onClick={() => setSelectedMethod(m.id)}
                    >
                      <div className="pay-method-radio">
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "white", display: selectedMethod === m.id ? "block" : "none" }} />
                      </div>
                      <div className="pay-method-icon">{m.icon}</div>
                      <div>
                        <div className="pay-method-name">{m.name}</div>
                        <div className="pay-method-desc">{m.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  className="btn-pay"
                  onClick={() => setStep("confirm")}
                >
                  Lanjutkan ke Konfirmasi →
                </button>
                <div className="secure-badge">
                  🔒 Pembayaran dienkripsi SSL 256-bit
                </div>
              </>
            )}

            {step === "confirm" && (
              <>
                <h2 className="payment-section-title">Konfirmasi Pembayaran</h2>

                <div className="card" style={{ marginBottom: 20 }}>
                  <div className="card-title">📋 Detail Proyek</div>
                  <div className="list-item">
                    <div className="list-item-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                      </svg>
                    </div>
                    <div className="list-item-info">
                      <div className="list-item-title">{project?.title ?? "-"}</div>
                      <div className="list-item-sub">{project?.designer?.specialty ?? "Creative Design"}</div>
                    </div>
                  </div>
                </div>

                <div className="card" style={{ marginBottom: 20 }}>
                  <div className="card-title">💳 Metode Terpilih</div>
                  <div className="list-item">
                    <div className="pay-method-icon" style={{ margin: 0, background: "var(--orange-pale)" }}>
                      {METHODS.find(m => m.id === selectedMethod)?.icon}
                    </div>
                    <div className="list-item-info">
                      <div className="list-item-title">{METHODS.find(m => m.id === selectedMethod)?.name}</div>
                      <div className="list-item-sub">{METHODS.find(m => m.id === selectedMethod)?.desc}</div>
                    </div>
                    <button
                      onClick={() => setStep("method")}
                      style={{ background: "none", border: "none", color: "var(--orange)", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                    >
                      Ubah
                    </button>
                  </div>
                </div>

                <div style={{ padding: "16px 20px", background: "#FFF8F3", border: "1px solid rgba(244,103,26,0.15)", borderRadius: 12, fontSize: 13, color: "var(--dark)", lineHeight: 1.6 }}>
                  ⚠️ Dengan mengklik <strong>Bayar Sekarang</strong>, kamu menyetujui bahwa pembayaran akan dijamin oleh sistem
                  escrow Artispace. Dana hanya akan diteruskan ke designer setelah proyek selesai.
                </div>

                <button
                  className="btn-pay"
                  onClick={handlePay}
                  disabled={paying}
                >
                  {paying ? "Memproses..." : `🔐 Bayar Sekarang ${formatRp(total)}`}
                </button>
                <div className="secure-badge">
                  🔒 Didukung oleh sistem Escrow Artispace
                </div>
              </>
            )}
          </div>

          {/* RIGHT — Order Summary */}
          <div>
            <div className="order-summary">
              <div className="order-summary-title">📦 Ringkasan Pesanan</div>

              <div className="order-row">
                <span className="order-row-label">Harga Proyek</span>
                <span className="order-row-value">{formatRp(projectPrice)}</span>
              </div>
              <div className="order-row">
                <span className="order-row-label">Biaya Platform (2.9%)</span>
                <span className="order-row-value">{formatRp(platformFee)}</span>
              </div>
              <div className="order-row">
                <span className="order-row-label">PPN (11%)</span>
                <span className="order-row-value">{formatRp(tax)}</span>
              </div>

              <div className="order-total">
                <span>Total</span>
                <span className="order-total-value">{formatRp(total)}</span>
              </div>

              <div style={{ marginTop: 20, padding: "12px 16px", background: "#E8FFF0", borderRadius: 10, fontSize: 13, color: "#1A8B40" }}>
                ✅ Dana dijamin oleh Escrow Artispace. Uang kamu aman.
              </div>

              <div style={{ marginTop: 16, fontSize: 12, color: "var(--muted)", lineHeight: 1.6 }}>
                Dengan melakukan pembayaran, kamu menyetujui
                <Link href="/" style={{ color: "var(--orange)", textDecoration: "none" }}> Syarat & Ketentuan</Link> Artispace.
              </div>
            </div>

            {/* Project Info Card */}
            <div className="order-summary" style={{ marginTop: 16, top: 500 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "var(--dark)", marginBottom: 14 }}>🎨 Info Designer</div>
              <div className="order-row">
                <span className="order-row-label">Spesialisasi</span>
                <span className="order-row-value">{project?.designer?.specialty ?? "-"}</span>
              </div>
              <div className="order-row">
                <span className="order-row-label">Tarif</span>
                <span className="order-row-value">
                  {project?.designer?.hourly_rate ? formatRp(project.designer.hourly_rate) + "/jt" : "-"}
                </span>
              </div>
              <div className="order-row" style={{ border: "none" }}>
                <span className="order-row-label">Status Proyek</span>
                <span className="badge badge-orange">{project?.status ?? "-"}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
