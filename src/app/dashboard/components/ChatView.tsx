"use client";

import { useState } from "react";
import { Send } from "lucide-react";

interface ChatMessage {
  from: "user" | "support";
  text: string;
  time: string;
}

const initialMessages: ChatMessage[] = [
  {
    from: "support",
    text: "Hi! Welcome to BitEx AI support. How can we help you today?",
    time: "Just now",
  },
];

export default function ChatView() {
  const [chatMessages, setChatMessages] =
    useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    setChatMessages((prev) => [
      ...prev,
      { from: "user", text: trimmed, time: "Just now" },
    ]);
    setInput("");

    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          from: "support",
          text: "Thanks for your message. An agent will be with you shortly.",
          time: "Just now",
        },
      ]);
    }, 1000);
  };

  return (
    <div
      style={{
        background: "#0d0e16",
        border: "1px solid #1f2937",
        borderRadius: 18,
        marginBottom: 24,
        overflow: "hidden",
        boxShadow: "0 20px 60px rgba(0,0,0,0.12)",
      }}
    >
      <div
        style={{
          padding: "18px 20px",
          borderBottom: "1px solid #1f2937",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 10,
              height: 10,
              background: "#10b981",
              borderRadius: "50%",
              boxShadow: "0 0 0 4px rgba(16,185,129,0.14)",
            }}
          />
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#f8fafc" }}>
              Live support
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>
              Chat with an agent instantly
            </div>
          </div>
        </div>
        <div
          style={{
            background: "rgba(91,33,182,0.12)",
            color: "#c4b5fd",
            padding: "6px 12px",
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          Online
        </div>
      </div>

      <div
        style={{
          padding: 20,
          minHeight: 240,
          maxHeight: 320,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          background: "linear-gradient(180deg, #0b0f1a 0%, #111827 100%)",
        }}
      >
        {chatMessages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: msg.from === "user" ? "flex-end" : "flex-start",
            }}
          >
            <div
              style={{
                maxWidth: "72%",
                background:
                  msg.from === "user"
                    ? "linear-gradient(135deg, #7c3aed, #a855f7)"
                    : "#111827",
                border:
                  msg.from === "user"
                    ? "1px solid rgba(167,139,250,0.18)"
                    : "1px solid #1f2937",
                borderRadius:
                  msg.from === "user"
                    ? "18px 18px 4px 18px"
                    : "18px 18px 18px 4px",
                padding: "14px 18px",
                color: "#fff",
                lineHeight: 1.65,
                boxShadow:
                  msg.from === "user"
                    ? "0 18px 35px rgba(124,58,237,0.12)"
                    : "0 10px 24px rgba(15,23,42,0.15)",
              }}
            >
              <div style={{ fontSize: 14, marginBottom: 6 }}>{msg.text}</div>
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(226,232,240,0.65)",
                  textAlign: msg.from === "user" ? "right" : "left",
                }}
              >
                {msg.time}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          padding: "12px 16px 16px",
          borderTop: "1px solid #1f2937",
          background: "#0b111d",
          display: "flex",
          gap: 10,
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Ask a question..."
          style={{
            flex: 1,
            padding: "14px 16px",
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 999,
            color: "#fff",
            fontSize: 14,
            outline: "none",
          }}
        />
        <button
          onClick={sendMessage}
          style={{
            width: 52,
            height: 52,
            background: "#7c3aed",
            border: "none",
            borderRadius: 999,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
            color: "#fff",
          }}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
