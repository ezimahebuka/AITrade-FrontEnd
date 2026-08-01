"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

function formatAmount(amount: number, currency = "USD") {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  } catch (e) {
    return `${amount} ${currency}`;
  }
}

function formatDate(d?: string | Date) {
  if (!d) return "";
  const dt = typeof d === "string" ? new Date(d) : d;
  return dt.toLocaleString();
}

export default function TransactionsPage() {
  const { user, loading } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loadingTx, setLoadingTx] = useState(false);
  const [isLocal, setIsLocal] = useState(false);

  useEffect(() => {
    async function load() {
      setLoadingTx(true);
      try {
        const res = await fetch("/api/dashboard/transactions");
        if (!res.ok) throw new Error("Failed to load transactions");
        const data = await res.json();
        setTransactions(data.transactions || []);
      } catch (err: any) {
        setError(err.message || "Unknown error");
      } finally {
        setLoadingTx(false);
      }
    }
    load();
    if (typeof window !== "undefined")
      setIsLocal(window.location.hostname === "localhost");
  }, []);

  if (loading) return <div style={{ padding: 20 }}>Loading account...</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ marginBottom: 12 }}>Transactions</h2>
      {error && (
        <div style={{ color: "#ef4444", marginBottom: 12 }}>{error}</div>
      )}

      {/* KYC banner */}
      {user && !(user as any).identityVerified && (
        <div
          style={{
            background: "linear-gradient(90deg,#0e0b14,#0c0a11)",
            border: "1px solid rgba(255,165,0,0.08)",
            padding: 12,
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                padding: "6px 10px",
                borderRadius: 8,
                background: "rgba(255,165,0,0.08)",
                color: "#f59e0b",
                fontWeight: 700,
              }}
            >
              Not verified
            </div>
            <div style={{ color: "#9ca3af" }}>KYC</div>
          </div>
          <div>
            <Link
              href="/dashboard/identity-verification"
              style={{ textDecoration: "none" }}
            >
              <button
                style={{
                  background: "#f59e0b",
                  border: "none",
                  padding: "8px 14px",
                  borderRadius: 8,
                  fontWeight: 700,
                }}
              >
                Verify Now
              </button>
            </Link>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gap: 12 }}>
        {loadingTx && (
          <div style={{ color: "#6b7280" }}>Loading transactions…</div>
        )}

        {!loadingTx && transactions.length === 0 && (
          <div style={{ color: "#6b7280" }}>No transactions found.</div>
        )}

        {transactions.map((t) => {
          const isPositive =
            t.type === "deposit" ||
            (typeof t.profit === "number" && t.profit > 0);
          const amountLabel =
            typeof t.profit === "number" && t.type === "robot-profit"
              ? `${t.profit >= 0 ? "+" : ""}${formatAmount(t.profit, t.currency)}`
              : formatAmount(t.amount, t.currency);

          return (
            <div
              key={t._id || t.id}
              style={{
                background: "linear-gradient(180deg,#0e0b14,#0c0a11)",
                padding: 16,
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,0.03)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.02)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    textTransform: "capitalize",
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                  }}
                >
                  <div style={{ textTransform: "capitalize" }}>{t.type}</div>
                  <div
                    style={{
                      fontSize: 12,
                      color: t.status === "completed" ? "#10b981" : "#f59e0b",
                      padding: "4px 8px",
                      borderRadius: 6,
                      background: "rgba(255,255,255,0.02)",
                      fontWeight: 700,
                    }}
                  >
                    {t.status}
                  </div>
                </div>
                <div
                  style={{
                    fontWeight: 800,
                    color: isPositive ? "#10b981" : "#ef4444",
                  }}
                >
                  {amountLabel}
                </div>
              </div>
              {t.description && (
                <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 6 }}>
                  {t.description}
                </div>
              )}
              <div style={{ fontSize: 12, color: "#4b5563", marginTop: 8 }}>
                {formatDate(t.date)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
