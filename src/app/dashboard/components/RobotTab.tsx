"use client";

import { useState } from "react";
import { Play, Square, Info } from "lucide-react";

const strategies = [
  {
    id: "scalping",
    name: "Scalping",
    icon: "⚡",
    returnRange: "8% – 14%",
    period: "24hrs",
    min: 100,
    profitInterval: "Every 5 mins",
    capital: "Returned after trade",
    desc: "Estimated 24 hour returns range from 8% to 14%, depending on market conditions. Minimum Amount: $100",
  },
  {
    id: "swing",
    name: "Swing Trading",
    icon: "📈",
    returnRange: "15% – 30%",
    period: "7 days",
    min: 500,
    profitInterval: "Daily",
    capital: "Returned after cycle",
    desc: "Medium-term positions riding momentum. Estimated 7-day returns 15%–30%. Minimum Amount: $500",
  },
  {
    id: "grid",
    name: "Grid Strategy",
    icon: "🔲",
    returnRange: "5% – 12%",
    period: "24hrs",
    min: 250,
    profitInterval: "Every 15 mins",
    capital: "Retained in grid",
    desc: "Automated buy/sell at set intervals. Estimated 24hr returns 5%–12%. Minimum Amount: $250",
  },
];

export default function RobotTab() {
  const [account, setAccount] = useState<"DEMO" | "LIVE">("DEMO");
  const [tradeAmount, setTradeAmount] = useState("");
  const [selectedStrategy, setSelectedStrategy] = useState(strategies[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const estimatedLow = tradeAmount
    ? (parseFloat(tradeAmount) * 0.08).toFixed(2)
    : "0";
  const estimatedHigh = tradeAmount
    ? (parseFloat(tradeAmount) * 0.14).toFixed(2)
    : "0";

  return (
    <div style={{ padding: "20px 16px 80px" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>Setup Robot</h2>
        <button
          onClick={() => setShowInfo(!showInfo)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            background: "none",
            border: "none",
            color: "#6b7280",
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          <Info size={15} /> How it works?
        </button>
      </div>

      {showInfo && (
        <div
          style={{
            background: "rgba(91,33,182,0.08)",
            border: "1px solid rgba(91,33,182,0.2)",
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
            color: "#93c5fd",
            fontSize: 13,
            lineHeight: 1.6,
          }}
        >
          Set your trade amount, choose Demo or Live, select a strategy, then
          hit &ldquo;Start Robot&rdquo;. The bot will execute trades
          automatically based on market signals.
        </div>
      )}

      {/* Trade Amount + Account Type */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 14,
          marginBottom: 20,
        }}
      >
        <div>
          <label
            style={{
              fontSize: 13,
              color: "#9ca3af",
              display: "block",
              marginBottom: 8,
            }}
          >
            Trade Amount
          </label>
          <div style={{ position: "relative" }}>
            <span
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#6b7280",
                fontWeight: 700,
              }}
            >
              $
            </span>
            <input
              type="number"
              value={tradeAmount}
              onChange={(e) => setTradeAmount(e.target.value)}
              placeholder="0"
              style={{
                width: "100%",
                padding: "13px 14px 13px 26px",
                background: "#111827",
                border: "1px solid #374151",
                borderRadius: 10,
                color: "#fff",
                fontSize: 16,
                fontWeight: 700,
                outline: "none",
              }}
            />
          </div>
        </div>

        <div>
          <label
            style={{
              fontSize: 13,
              color: "#9ca3af",
              display: "block",
              marginBottom: 8,
            }}
          >
            Choose Account
          </label>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}
          >
            {(["DEMO", "LIVE"] as const).map((acc) => (
              <button
                key={acc}
                onClick={() => setAccount(acc)}
                style={{
                  padding: "13px 0",
                  background: account === acc ? "transparent" : "#111827",
                  border:
                    account === acc ? "2px solid #5b21b6" : "1px solid #374151",
                  borderRadius: 10,
                  color: account === acc ? "#fff" : "#9ca3af",
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                {acc}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Estimated Profits */}
      <div style={{ marginBottom: 20 }}>
        <div
          style={{
            fontSize: 13,
            color: "#9ca3af",
            textAlign: "center",
            marginBottom: 8,
          }}
        >
          Estimated Profits in 24hrs
        </div>
        <div
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 10,
            padding: "14px",
            textAlign: "center",
            fontSize: 20,
            fontWeight: 800,
          }}
        >
          <span style={{ color: "#10b981" }}>${estimatedLow}</span>
          <span style={{ color: "#6b7280", margin: "0 8px" }}>—</span>
          <span style={{ color: "#10b981" }}>${estimatedHigh}</span>
        </div>
      </div>

      {/* Broker row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginBottom: 24,
        }}
      >
        {[
          { label: "Crypto Exchange", name: "BYBIT", dot: "#10b981" },
          { label: "Forex Broker", name: "XTB", dot: "#10b981" },
        ].map((b) => (
          <div key={b.label}>
            <div
              style={{
                fontSize: 12,
                color: "#6b7280",
                marginBottom: 6,
              }}
            >
              {b.label}
            </div>
            <div
              style={{
                background: "#111827",
                border: "1px solid #374151",
                borderRadius: 10,
                padding: "12px 14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span style={{ fontWeight: 800, fontSize: 15 }}>{b.name}</span>
              <span
                style={{
                  width: 10,
                  height: 10,
                  background: b.dot,
                  borderRadius: "50%",
                  display: "inline-block",
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Strategy selector */}
      <div style={{ marginBottom: 20 }}>
        <div
          style={{
            fontSize: 13,
            color: "#9ca3af",
            marginBottom: 10,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            fontWeight: 700,
          }}
        >
          Select Strategy
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {strategies.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedStrategy(s)}
              style={{
                background: "#111827",
                border:
                  selectedStrategy.id === s.id
                    ? "1px solid #5b21b6"
                    : "1px solid #1f2937",
                borderRadius: 12,
                padding: 16,
                textAlign: "left",
                cursor: "pointer",
                display: "flex",
                alignItems: "flex-start",
                gap: 14,
              }}
            >
              <span style={{ fontSize: 28, lineHeight: 1 }}>{s.icon}</span>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#fff",
                    marginBottom: 4,
                  }}
                >
                  {s.name}
                </div>
                <div
                  style={{ fontSize: 13, color: "#9ca3af", lineHeight: 1.5 }}
                >
                  {s.desc}
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 16,
                    marginTop: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>
                      Returns
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#10b981",
                      }}
                    >
                      {s.returnRange}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>
                      Min Amount
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>
                      ${s.min}
                    </div>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Robot Takes Profits / Capital */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginBottom: 24,
        }}
      >
        {[
          {
            label: "Robot Takes Profits",
            value: selectedStrategy.profitInterval,
          },
          { label: "Capital", value: selectedStrategy.capital },
        ].map((item) => (
          <div key={item.label}>
            <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6 }}>
              {item.label}
            </div>
            <div
              style={{
                background: "#111827",
                border: "1px solid #374151",
                borderRadius: 10,
                padding: "12px 14px",
                fontSize: 14,
                fontWeight: 600,
                color: "#e5e7eb",
              }}
            >
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Start/Stop Button */}
      <button
        onClick={() => setIsRunning(!isRunning)}
        style={{
          width: "100%",
          padding: "16px",
          background: isRunning ? "#1f2937" : "#5b21b6",
          border: isRunning ? "1px solid #ef4444" : "none",
          borderRadius: 12,
          color: isRunning ? "#ef4444" : "#fff",
          fontWeight: 800,
          fontSize: 16,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          transition: "all 0.2s",
        }}
      >
        {isRunning ? (
          <>
            <Square size={18} fill="#ef4444" /> Stop Robot
          </>
        ) : (
          <>
            <Play size={18} fill="#fff" /> Start Robot
          </>
        )}
      </button>

      {isRunning && (
        <div
          style={{
            marginTop: 12,
            padding: "12px 16px",
            background: "rgba(16,185,129,0.08)",
            border: "1px solid rgba(16,185,129,0.2)",
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: "#10b981",
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              background: "#10b981",
              borderRadius: "50%",
              display: "inline-block",
              animation: "pulse-green 2s infinite",
            }}
          />
          Robot is running · {selectedStrategy.name} · {account}
        </div>
      )}
    </div>
  );
}
