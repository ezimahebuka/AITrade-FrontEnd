"use client";

import { Briefcase } from "lucide-react";

const mockDeals = [
  {
    id: 1,
    pair: "BTC/USD",
    type: "BUY",
    amount: 500,
    profit: 47.2,
    status: "closed",
    time: "2h ago",
  },
  {
    id: 2,
    pair: "ETH/USD",
    type: "SELL",
    amount: 300,
    profit: -12.5,
    status: "closed",
    time: "5h ago",
  },
  {
    id: 3,
    pair: "EUR/USD",
    type: "BUY",
    amount: 1000,
    profit: 18.9,
    status: "closed",
    time: "1d ago",
  },
];

export default function DealsTab() {
  const hasDeals = mockDeals.length > 0;

  return (
    <div style={{ padding: "20px 16px 80px" }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>Deals</h2>

      {!hasDeals ? (
        <div
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 12,
            padding: 20,
            textAlign: "center",
            color: "#6b7280",
            fontSize: 14,
          }}
        >
          No trade activity yet.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {/* Summary cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 10,
              marginBottom: 8,
            }}
          >
            {[
              {
                label: "Total Trades",
                value: mockDeals.length.toString(),
                color: "#5b21b6",
              },
              {
                label: "Total Profit",
                value: `$${mockDeals.reduce((s, d) => s + d.profit, 0).toFixed(2)}`,
                color: "#10b981",
              },
              {
                label: "Win Rate",
                value: `${Math.round((mockDeals.filter((d) => d.profit > 0).length / mockDeals.length) * 100)}%`,
                color: "#f59e0b",
              },
            ].map((s) => (
              <div
                key={s.label}
                style={{
                  background: "#111827",
                  border: "1px solid #1f2937",
                  borderRadius: 10,
                  padding: "14px 12px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: s.color,
                    marginBottom: 2,
                  }}
                >
                  {s.value}
                </div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 4,
            }}
          >
            <Briefcase size={14} color="#6b7280" />
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#6b7280",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Trade History
            </span>
          </div>

          {mockDeals.map((deal) => (
            <div
              key={deal.id}
              style={{
                background: "#111827",
                border: "1px solid #1f2937",
                borderRadius: 12,
                padding: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    background:
                      deal.type === "BUY"
                        ? "rgba(16,185,129,0.15)"
                        : "rgba(239,68,68,0.15)",
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    fontWeight: 800,
                    color: deal.type === "BUY" ? "#10b981" : "#ef4444",
                  }}
                >
                  {deal.type}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>
                    {deal.pair}
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>
                    ${deal.amount.toLocaleString()} · {deal.time}
                  </div>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: deal.profit >= 0 ? "#10b981" : "#ef4444",
                  }}
                >
                  {deal.profit >= 0 ? "+" : ""}${deal.profit.toFixed(2)}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#6b7280",
                    textTransform: "uppercase",
                  }}
                >
                  {deal.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
