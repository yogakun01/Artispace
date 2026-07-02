"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import { useUserProfile } from "@/hooks/useUserProfile";

const conversations = [
  { id: 1, name: "Rina Pratiwi", emoji: "🎨", preview: "Halo! Saya sudah review brief-nya...", time: "2j lalu", unread: 2 },
  { id: 2, name: "Dika Ramadhan", emoji: "✏️", preview: "Design revision sudah selesai!", time: "1h lalu", unread: 0 },
  { id: 3, name: "Siti Nuraini", emoji: "💫", preview: "Terima kasih atas kepercayaannya!", time: "2h lalu", unread: 1 },
];

const messages: Record<number, { text: string; out: boolean; time: string }[]> = {
  1: [
    { text: "Halo! Saya sudah review brief-nya, sangat jelas sekali.", out: false, time: "10:30" },
    { text: "Saya rasa saya bisa bantu proyek ini. Kapan kita bisa mulai diskusi?", out: false, time: "10:31" },
    { text: "Halo Rina! Senang sekali. Boleh mulai besok?", out: true, time: "11:00" },
    { text: "Siap! Besok jam 10 pagi ya. Saya akan kirim concept awal dulu.", out: false, time: "11:05" },
    { text: "Oke, ditunggu. Terima kasih!", out: true, time: "11:06" },
  ],
  2: [
    { text: "Design revision sudah selesai! Cek ya.", out: false, time: "Kemarin" },
    { text: "Wah cepat sekali! Saya cek dulu.", out: true, time: "Kemarin" },
    { text: "Revisinya sudah oke, thanks Dika!", out: true, time: "Kemarin" },
  ],
  3: [
    { text: "Terima kasih atas kepercayaannya!", out: false, time: "2h lalu" },
    { text: "Sama-sama, hasilnya sangat bagus!", out: true, time: "2h lalu" },
  ],
};

export default function MessagesPage() {
  const { profile, loading: profileLoading } = useUserProfile();
  const [active, setActive] = useState(1);
  const [input, setInput] = useState("");

  const activeConv = conversations.find((c) => c.id === active)!;
  const msgs = messages[active] || [];

  if (profileLoading) return null;

  return (
    <div className="dash-layout">
      <Sidebar role={profile?.role ?? "client"} userName={profile?.fullName ?? "..."} />
      <main className="dash-content" style={{ padding: "36px 40px" }}>
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Pesan</h1>
            <p className="dash-subtitle">Komunikasi dengan designer kamu.</p>
          </div>
        </div>

        <div className="messages-layout">
          {/* Conversation list */}
          <div className="conv-list">
            <div className="conv-header">Percakapan</div>
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className={`conv-item ${active === conv.id ? "active" : ""}`}
                onClick={() => setActive(conv.id)}
              >
                <div className="conv-avatar">{conv.emoji}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div className="conv-name">{conv.name}</div>
                    <span style={{ fontSize: 11, color: "var(--muted)" }}>{conv.time}</span>
                  </div>
                  <div className="conv-preview">{conv.preview}</div>
                </div>
                {conv.unread > 0 && (
                  <span className="sidebar-badge" style={{ marginLeft: 4 }}>{conv.unread}</span>
                )}
              </div>
            ))}
          </div>

          {/* Chat area */}
          <div className="chat-area">
            <div className="chat-header">
              <div className="conv-avatar">{activeConv.emoji}</div>
              <div>
                <div className="conv-name">{activeConv.name}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Online</div>
              </div>
            </div>

            <div className="chat-messages">
              {msgs.map((m, i) => (
                <div key={i} className={`msg ${m.out ? "msg-out" : "msg-in"}`}>
                  {m.text}
                  <div style={{ fontSize: 10, opacity: 0.6, marginTop: 4, textAlign: "right" }}>{m.time}</div>
                </div>
              ))}
            </div>

            <div className="chat-input-area">
              <input
                className="chat-input"
                placeholder="Tulis pesan..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") setInput(""); }}
              />
              <button
                className="btn-sm btn-sm-primary"
                onClick={() => setInput("")}
                style={{ padding: "11px 18px" }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
