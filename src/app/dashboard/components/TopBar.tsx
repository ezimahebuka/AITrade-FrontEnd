"use client";

import { CreditCard, RefreshCw } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

export default function TopBar() {
  const { user, loading, lastUpdated } = useAuth();

  const demoText = loading
    ? "Loading..."
    : `$${Number(user?.demoBalance ?? 0).toLocaleString("en-US", {
        minimumFractionDigits: 2,
      })}`;

  const liveText = loading
    ? "Loading..."
    : `$${Number(user?.liveBalance ?? 0).toLocaleString("en-US", {
        minimumFractionDigits: 2,
      })}`;

  return (
    <div
      style={{
        background: "#0a0a0f",
        borderBottom: "1px solid #1f2937",
        padding: "12px 16px",
        display: "flex",
        alignItems: "center",
        gap: 10,
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      <button
        style={{
          flex: 1,
          padding: "10px 14px",
          background: "#111827",
          border: "1px solid #374151",
          borderRadius: 10,
          color: "#fff",
          textAlign: "left",
          cursor: "pointer",
        }}
      >
        <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 2 }}>
          Demo account
        </div>
        <div style={{ fontSize: 15, fontWeight: 700 }}>{demoText}</div>
      </button>

      <button
        style={{
          flex: 1,
          padding: "10px 14px",
          background: "#111827",
          border: "1px solid #374151",
          borderRadius: 10,
          color: "#fff",
          textAlign: "left",
          cursor: "pointer",
        }}
      >
        <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 2 }}>
          Live account
        </div>
        <div style={{ fontSize: 15, fontWeight: 700 }}>{liveText}</div>
      </button>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 6,
        }}
      >
        <Link
          href="/withdraw"
          style={{
            padding: "10px 18px",
            background: "#111827",
            border: "1px solid #374151",
            borderRadius: 10,
            color: "#e5e7eb",
            fontWeight: 700,
            fontSize: 14,
            textDecoration: "none",
            whiteSpace: "nowrap",
          }}
        >
          Withdraw
        </Link>
        <Link
          href="/deposit"
          style={{
            padding: "10px 18px",
            background: "#5b21b6",
            border: "none",
            borderRadius: 10,
            color: "#fff",
            fontWeight: 700,
            fontSize: 14,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexShrink: 0,
          }}
        >
          <CreditCard size={15} />
          Deposit
        </Link>
        <div
          style={{
            fontSize: 11,
            color: "#6b7280",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <RefreshCw
            size={14}
            style={{
              opacity: 0.6,
              transition: "transform 0.2s",
            }}
          />
          <span>
            {lastUpdated
              ? `Updated ${lastUpdated.toLocaleTimeString()}`
              : "Updating..."}
          </span>
        </div>
      </div>
    </div>
  );
}
