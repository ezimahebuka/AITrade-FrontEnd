"use client";

import { useEffect, useMemo, useState } from "react";
import { Briefcase } from "lucide-react";

interface TransactionDeal {
  _id: string;
  type: string;
  amount: number;
  currency: string;
  pair?: string;
  side?: string;
  profit?: number;
  date: string;
  description: string;
  status: string;
}

function formatAmount(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

function formatTime(dateValue: string) {
  const date = new Date(dateValue);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return "Less than 1h ago";
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.floor(diffHours / 24)}d ago`;
}

export default function DealsTab() {
  const [deals, setDeals] = useState<TransactionDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDeals() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/dashboard/transactions");
        if (!res.ok) {
          const payload = await res.json().catch(() => null);
          throw new Error(payload?.error || "Failed to load deals.");
        }
        const data = await res.json();
        setDeals(data.transactions || []);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unable to load deals.";
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    loadDeals();
  }, []);

  const summary = useMemo(() => {
    const totalTrades = deals.length;
    const totalProfit = deals.reduce(
      (sum, deal) => sum + (deal.profit ?? 0),
      0,
    );
    const winCount = deals.filter((deal) => (deal.profit ?? 0) > 0).length;
    const winRate =
      totalTrades > 0 ? Math.round((winCount / totalTrades) * 100) : 0;

    return { totalTrades, totalProfit, winRate };
  }, [deals]);

  return (
    <div style={{ padding: "20px 16px 80px" }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>Deals</h2>

      {error && (
        <div
          style={{
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.25)",
            borderRadius: 12,
            padding: 16,
            color: "#fecaca",
            marginBottom: 16,
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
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
          Loading deals...
        </div>
      ) : deals.length === 0 ? (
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
                value: summary.totalTrades.toString(),
                color: "#5b21b6",
              },
              {
                label: "Total Profit",
                value: formatAmount(
                  summary.totalProfit,
                  deals[0]?.currency || "USD",
                ),
                color: "#10b981",
              },
              {
                label: "Win Rate",
                value: `${summary.winRate}%`,
                color: "#f59e0b",
              },
            ].map((item) => (
              <div
                key={item.label}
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
                    color: item.color,
                    marginBottom: 2,
                  }}
                >
                  {item.value}
                </div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>
                  {item.label}
                </div>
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

          {deals.map((deal) => {
            const typeKey = deal.type.toLowerCase();
            const isPositive =
              typeKey === "deposit" ||
              typeKey === "robot-profit" ||
              (typeof deal.profit === "number" && deal.profit > 0);
            const badgeLabel =
              typeKey === "robot-reserve"
                ? "Reserved"
                : typeKey === "robot-profit"
                  ? "Robot Profit"
                  : deal.type;
            const iconLabel =
              typeKey === "robot-reserve"
                ? "RESERVE"
                : typeKey === "robot-profit"
                  ? "PROFIT"
                  : deal.type.toUpperCase();
            const profitVal = typeof deal.profit === "number" ? deal.profit : 0;
            const amountLabel =
              typeKey === "robot-profit"
                ? `${profitVal >= 0 ? "+" : ""}${formatAmount(
                    profitVal,
                    deal.currency,
                  )}`
                : formatAmount(deal.amount, deal.currency);

            return (
              <div
                key={deal._id}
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
                      background: isPositive
                        ? "rgba(16,185,129,0.15)"
                        : "rgba(239,68,68,0.15)",
                      borderRadius: 10,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 10,
                      fontWeight: 800,
                      color: isPositive ? "#10b981" : "#ef4444",
                      textAlign: "center",
                      lineHeight: 1.2,
                      padding: "0 4px",
                    }}
                  >
                    {iconLabel}
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>
                      {deal.pair || deal.description || deal.currency}
                    </div>
                    <div style={{ fontSize: 12, color: "#6b7280" }}>
                      {deal.side ? `${deal.side.toUpperCase()} · ` : ""}
                      {amountLabel} · {formatTime(deal.date)}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: isPositive ? "#10b981" : "#ef4444",
                    }}
                  >
                    {amountLabel}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "#6b7280",
                      textTransform: "uppercase",
                    }}
                  >
                    {badgeLabel}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
