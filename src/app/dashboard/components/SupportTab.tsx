"use client";

import { useState } from "react";
import {
  MessageSquare,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import ChatView from "./ChatView";

const faqs = [
  {
    q: "How does the trading robot work?",
    a: "The robot uses algorithmic strategies to analyze market conditions and execute buy/sell orders automatically based on pre-defined parameters you set.",
  },
  {
    q: "Is my money safe?",
    a: "We integrate directly with your existing exchange accounts via secure API keys. We never hold your funds. All trading happens on your connected broker/exchange.",
  },
  {
    q: "What are the minimum deposit requirements?",
    a: "The Scalping strategy requires a minimum of $100, Swing Trading $500, and Grid Strategy $250. Demo accounts start with $10,000 virtual balance.",
  },
  {
    q: "How do I connect my exchange?",
    a: "Go to Account → Connected Brokers and follow the guide to generate API keys from your exchange and paste them in. Read-only keys are not sufficient — you need trading permissions.",
  },
  {
    q: "Can I run the robot on Demo and Live simultaneously?",
    a: "Yes. You can have separate robot configurations running on Demo and Live accounts at the same time.",
  },
];

export default function SupportTab() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div style={{ padding: "20px 16px 80px" }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>
        Support
      </h2>
      <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 24 }}>
        Help Center & Live Chat
      </p>

      {/* Quick actions */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 10,
          marginBottom: 24,
        }}
      >
        <button
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 12,
            padding: 20,
            textAlign: "center",
            cursor: "pointer",
            color: "#fff",
          }}
        >
          <MessageSquare
            size={24}
            color="#a78bfa"
            style={{ margin: "0 auto 8px" }}
          />
          <div style={{ fontSize: 14, fontWeight: 600 }}>Live Chat</div>
          <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
            Avg response 2 mins
          </div>
        </button>
        <button
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 12,
            padding: 20,
            textAlign: "center",
            cursor: "pointer",
            color: "#fff",
          }}
        >
          <HelpCircle
            size={24}
            color="#f59e0b"
            style={{ margin: "0 auto 8px" }}
          />
          <div style={{ fontSize: 14, fontWeight: 600 }}>Help Center</div>
          <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
            Browse articles
          </div>
        </button>
      </div>

      <ChatView />

      {/* FAQ */}
      <h3
        style={{
          fontSize: 14,
          fontWeight: 700,
          color: "#9ca3af",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          marginBottom: 12,
        }}
      >
        Frequently Asked Questions
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {faqs.map((faq, i) => (
          <div
            key={i}
            style={{
              background: "#111827",
              border: "1px solid #1f2937",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <button
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
              style={{
                width: "100%",
                padding: "14px 16px",
                background: "none",
                border: "none",
                color: "#fff",
                textAlign: "left",
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {faq.q}
              {openFaq === i ? (
                <ChevronUp size={16} color="#6b7280" />
              ) : (
                <ChevronDown size={16} color="#6b7280" />
              )}
            </button>
            {openFaq === i && (
              <div
                style={{
                  padding: "0 16px 14px",
                  fontSize: 13,
                  color: "#9ca3af",
                  lineHeight: 1.6,
                  borderTop: "1px solid #1f2937",
                  paddingTop: 12,
                }}
              >
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
