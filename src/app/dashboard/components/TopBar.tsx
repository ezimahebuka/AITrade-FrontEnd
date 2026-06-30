"use client";

import { CreditCard } from "lucide-react";

interface TopBarProps {
  demoBalance: number;
  liveBalance: number;
}

export default function TopBar({ demoBalance, liveBalance }: TopBarProps) {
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
        <div style={{ fontSize: 15, fontWeight: 700 }}>
          ${demoBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </div>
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
        <div style={{ fontSize: 15, fontWeight: 700 }}>
          ${liveBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </div>
      </button>

      <button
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
      </button>
    </div>
  );
}
