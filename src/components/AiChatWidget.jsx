"use client";

import { useState, useRef, useEffect } from "react";

export default function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Halo! Saya Asisten AI PT Visa Indo. Ada yang bisa saya bantu mengenai layanan perdagangan batubara, spesifikasi produk, atau lokasi kantor kami?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function handleSend(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || data.error || "Maaf, terjadi kendala koneksi AI.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Gagal menghubungi server AI. Coba lagi sesaat lagi." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="notranslate" style={{ position: "fixed", right: 20, bottom: 20, zIndex: 9999 }}>
      {open && (
        <div
          style={{
            width: 350,
            maxWidth: "calc(100vw - 32px)",
            height: 460,
            background: "#fff",
            borderRadius: 16,
            boxShadow: "0 16px 40px rgba(0,0,0,0.22)",
            border: "1px solid #e5e7eb",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            marginBottom: 12,
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #0f172a, #1e293b)",
              color: "#fff",
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>PT Visa Indo AI Agent</div>
              <div style={{ fontSize: 11, color: "#cbd5e1" }}>Asisten Virtual Coal Trading</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup Chat"
              style={{
                background: "transparent",
                border: "none",
                color: "#fff",
                fontSize: 20,
                cursor: "pointer",
                lineHeight: 1,
              }}
            >
              &times;
            </button>
          </div>

          <div
            style={{
              flex: 1,
              padding: 14,
              overflowY: "auto",
              background: "#f8fafc",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                  background: m.role === "user" ? "#d97706" : "#ffffff",
                  color: m.role === "user" ? "#ffffff" : "#1e293b",
                  border: m.role === "user" ? "none" : "1px solid #e2e8f0",
                  padding: "9px 13px",
                  borderRadius: 12,
                  fontSize: 13.5,
                  lineHeight: 1.5,
                  maxWidth: "84%",
                  whiteSpace: "pre-wrap",
                }}
              >
                {m.content}
              </div>
            ))}
            {loading && (
              <div style={{ fontSize: 12, color: "#64748b", fontStyle: "italic" }}>
                AI sedang mengetik...
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSend}
            style={{
              display: "flex",
              gap: 8,
              padding: 10,
              borderTop: "1px solid #e2e8f0",
              background: "#fff",
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pertanyaan Anda..."
              style={{
                flex: 1,
                border: "1px solid #cbd5e1",
                borderRadius: 8,
                padding: "8px 10px",
                fontSize: 13.5,
                outline: "none",
              }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{
                background: "#d97706",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                padding: "8px 14px",
                fontWeight: 600,
                fontSize: 13.5,
                cursor: "pointer",
              }}
            >
              Kirim
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          background: "linear-gradient(135deg, #d97706, #b45309)",
          color: "#fff",
          border: "none",
          borderRadius: 999,
          padding: "12px 18px",
          fontWeight: 700,
          fontSize: 14,
          boxShadow: "0 10px 25px rgba(180, 83, 9, 0.38)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span>💬</span>
        <span>{open ? "Tutup AI" : "Tanya AI Visa Indo"}</span>
      </button>
    </div>
  );
}