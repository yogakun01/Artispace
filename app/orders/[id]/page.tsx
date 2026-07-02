"use client";

import { useEffect, useState, use } from "react";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [designerNotes, setDesignerNotes] = useState("");

  const fetchOrder = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`/api/orders/${resolvedParams.id}`, {
        headers: {
          "Authorization": session ? `Bearer ${session.access_token}` : ""
        }
      });
      const json = await res.json();
      if (json.success) {
        setOrder(json.data);
      } else {
        alert("Gagal memuat pesanan: " + json.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [resolvedParams.id]);

  const updateStatus = async (newStatus: string) => {
    setUpdating(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`/api/orders/${resolvedParams.id}/status`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": session ? `Bearer ${session.access_token}` : ""
        },
        body: JSON.stringify({ 
          status: newStatus,
          designer_notes: designerNotes || undefined
        }),
      });
      const json = await res.json();
      if (json.success) {
        // Re-fetch from server to get fresh, consistent data
        await fetchOrder();
      } else {
        alert("Gagal update: " + json.error);
      }
    } catch (err) {
      alert("Error.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div style={{ padding: 100, textAlign: "center" }}>Memuat detail pesanan...</div>;
  if (!order) return <div style={{ padding: 100, textAlign: "center" }}>Pesanan tidak ditemukan.</div>;

  const statusLabels: Record<string, string> = {
    pending_designer_review: "Menunggu Persetujuan Desainer",
    accepted: "Pesanan Diterima",
    rejected: "Pesanan Ditolak",
    waiting_for_payment: "Menunggu Pembayaran",
    paid: "Dibayar",
    in_progress: "Sedang Dikerjakan",
    submitted: "Hasil Dikirim",
    revision_requested: "Revisi Diminta",
    approved: "Selesai & Disetujui",
    completed: "Selesai (Dana Cair)",
    cancelled: "Dibatalkan",
  };

  return (
    <>
      <nav style={{ padding: "16px 24px", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", background: "#fff", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button
            onClick={() => router.back()}
            style={{ background: "none", border: "1px solid #eee", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 13, color: "var(--muted)", display: "flex", alignItems: "center", gap: 6 }}
          >
            ← Kembali ke Profil Designer
          </button>
          <Link href="/dashboard" style={{ fontWeight: "bold", textDecoration: "none", color: "var(--primary)" }}>Artispace</Link>
        </div>
        <Link href="/orders" style={{ fontSize: 13, color: "var(--muted)", textDecoration: "none" }}>Pesanan Saya</Link>
      </nav>

      <div style={{ padding: "48px 24px", maxWidth: 800, margin: "0 auto", minHeight: "100vh" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
          <h1 style={{ margin: 0 }}>Detail Pesanan</h1>
          <div style={{ 
            padding: "6px 12px", 
            borderRadius: 20, 
            background: "var(--primary)", 
            color: "#fff",
            fontSize: 14,
            fontWeight: 500
          }}>
            {statusLabels[order.status] || order.status}
          </div>
        </div>

        <div style={{ display: "grid", gap: 24 }}>
          {/* Order Snapshot Card */}
          <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 24, background: "#fff" }}>
            <h2 style={{ fontSize: 18, margin: "0 0 16px 0", borderBottom: "1px solid #eee", paddingBottom: 12 }}>Informasi Pekerjaan</h2>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <div>
                <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Judul Brief</div>
                <div style={{ fontWeight: 500 }}>{order.brief_snapshot?.title}</div>
              </div>
              <div>
                <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Layanan Desainer</div>
                <div style={{ fontWeight: 500 }}>{order.service_snapshot?.service_name}</div>
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Deskripsi Detail</div>
                <div style={{ fontSize: 14, lineHeight: 1.6, color: "#333", whiteSpace: "pre-wrap" }}>
                  {order.brief_snapshot?.description}
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Actors Card */}
          <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 24, background: "#fff" }}>
             <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
              <div>
                <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Klien</div>
                <div style={{ fontWeight: 500 }}>{order.client?.full_name}</div>
              </div>
              <div>
                <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Desainer</div>
                <div style={{ fontWeight: 500 }}>{order.designer?.profile?.full_name}</div>
              </div>
              <div>
                <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>Harga Disepakati</div>
                <div style={{ fontWeight: "bold", color: "var(--primary)", fontSize: 18 }}>
                  Rp {order.agreed_price?.toLocaleString()}
                </div>
              </div>
             </div>
          </div>

          {order.designer_notes && (
            <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 24, background: "#f9fafb" }}>
               <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>Catatan Desainer:</div>
               <div style={{ fontStyle: "italic", color: "#333" }}>"{order.designer_notes}"</div>
            </div>
          )}

          {/* Action Area based on Role and Status */}
          <div style={{ marginTop: 24, display: "flex", gap: 16, flexDirection: "column" }}>
            
            {/* DESIGNER ACTIONS */}
            {order.is_designer && order.status === 'pending_designer_review' && (
              <div style={{ border: "1px solid #e2e8f0", padding: 24, borderRadius: 12, background: "#f8fafc" }}>
                <h3 style={{ margin: "0 0 16px 0", fontSize: 16 }}>Tinjauan Pesanan</h3>
                <textarea 
                  placeholder="Tambahkan catatan opsional (misal: alasan penolakan, atau pesan ke klien)..."
                  value={designerNotes}
                  onChange={e => setDesignerNotes(e.target.value)}
                  style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #cbd5e1", marginBottom: 16, minHeight: 80 }}
                />
                <div style={{ display: "flex", gap: 12 }}>
                  <button 
                    onClick={() => updateStatus('accepted')}
                    disabled={updating}
                    style={{ flex: 1, padding: 12, background: "var(--primary)", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: "bold" }}>
                    {updating ? "Memproses..." : "Terima Pesanan"}
                  </button>
                  <button 
                    onClick={() => updateStatus('rejected')}
                    disabled={updating}
                    style={{ padding: 12, background: "#fff", color: "#ef4444", border: "1px solid #ef4444", borderRadius: 8, cursor: "pointer", fontWeight: "bold" }}>
                    Tolak
                  </button>
                </div>
              </div>
            )}

            {order.is_designer && (order.status === 'in_progress' || order.status === 'revision_requested') && (
              <button 
                onClick={() => updateStatus('submitted')}
                disabled={updating}
                style={{ padding: 14, background: "var(--primary)", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: "bold" }}>
                Kirim Hasil Pekerjaan
              </button>
            )}

            {/* CLIENT ACTIONS */}
            {order.is_client && order.status === 'pending_designer_review' && (
              <div style={{ padding: 16, background: "#fffbeb", color: "#b45309", borderRadius: 8, textAlign: "center" }}>
                Pesanan sedang ditinjau oleh desainer. Harap tunggu persetujuan.
              </div>
            )}

            {order.is_client && order.status === 'pending_designer_review' && (
              <Link
                href="/dashboard"
                style={{ display: "block", textAlign: "center", padding: "10px 16px", background: "transparent", color: "var(--muted)", border: "1px solid #e2e8f0", borderRadius: 8, textDecoration: "none", fontSize: 14 }}
              >
                ← Kembali ke Dashboard
              </Link>
            )}

            {order.is_client && order.status === 'accepted' && (
              <button 
                onClick={() => updateStatus('waiting_for_payment')}
                disabled={updating}
                style={{ padding: 14, background: "#10b981", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: "bold" }}>
                {updating ? "Memproses..." : "Lanjut ke Pembayaran"}
              </button>
            )}

            {order.is_client && order.status === 'waiting_for_payment' && (
               <Link href={`/payment/${order.id}`} style={{ 
                 display: "block", textAlign: "center", padding: 14, background: "var(--primary)", 
                 color: "#fff", textDecoration: "none", borderRadius: 8, fontWeight: "bold" 
               }}>
                 Bayar Sekarang via Midtrans
               </Link>
            )}

            {order.is_client && order.status === 'submitted' && (
               <div style={{ display: "flex", gap: 12 }}>
                  <button 
                    onClick={() => updateStatus('approved')}
                    disabled={updating}
                    style={{ flex: 1, padding: 14, background: "#10b981", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: "bold" }}>
                    Setujui Hasil
                  </button>
                  <button 
                    onClick={() => updateStatus('revision_requested')}
                    disabled={updating}
                    style={{ padding: 14, background: "#fff", color: "#f59e0b", border: "1px solid #f59e0b", borderRadius: 8, cursor: "pointer", fontWeight: "bold" }}>
                    Minta Revisi
                  </button>
               </div>
            )}
            
            {order.is_client && ['pending_designer_review', 'accepted', 'waiting_for_payment'].includes(order.status) && (
              <button 
                onClick={() => {
                  if (confirm("Yakin membatalkan pesanan?")) updateStatus('cancelled')
                }}
                disabled={updating}
                style={{ marginTop: 12, padding: 10, background: "transparent", color: "#64748b", border: "none", cursor: "pointer", textDecoration: "underline" }}>
                Batalkan Pesanan
              </button>
            )}

          </div>
        </div>
      </div>
    </>
  );
}
