"use client";

import { useState } from "react";
import {
  Upload,
  CreditCard,
  ArrowLeftRight,
  Lock,
  UserCheck,
  Users,
  Link2,
  Wallet,
  UserCog,
  Languages,
  LogOut,
  Camera,
  ChevronRight,
} from "lucide-react";
import NextLink from "next/link";

export default function AccountTab() {
  const [kycStatus] = useState<"verified" | "unverified">("unverified");

  const menuItems = [
    {
      icon: <ArrowLeftRight size={18} />,
      label: "Transactions",
      sub: "Deposits & Withdrawals",
    },
    {
      icon: <Lock size={18} />,
      label: "Security",
      sub: "2FA Authenticator",
    },
    {
      icon: <UserCheck size={18} />,
      label: "Identity Verification",
      sub: kycStatus === "verified" ? "Verified" : "Not verified",
      subColor: kycStatus === "verified" ? "#10b981" : "#f59e0b",
    },
    {
      icon: <Users size={18} />,
      label: "Referrals",
      sub: "Your Link & Earnings",
    },
    {
      icon: <Link2 size={18} />,
      label: "Connected Brokers",
      sub: "BYBIT · XTB",
    },
    {
      icon: <Wallet size={18} />,
      label: "Connect Your Wallet",
      sub: "MetaMask · WalletConnect",
    },
    {
      icon: <UserCog size={18} />,
      label: "Account Information",
      sub: undefined,
    },
    {
      icon: <UserCog size={18} />,
      label: "Account Manager",
      sub: "Telegram",
    },
    {
      icon: <Languages size={18} />,
      label: "Language",
      sub: "English",
    },
  ];

  return (
    <div style={{ padding: "20px 16px 80px" }}>
      {/* Profile card */}
      <div
        style={{
          background: "#111827",
          border: "1px solid #1f2937",
          borderRadius: 16,
          padding: 20,
          marginBottom: 16,
        }}
      >
        {/* Top row: avatar + name/email */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginBottom: 14,
          }}
        >
          {/* Avatar */}
          <div style={{ position: "relative", flexShrink: 0 }}>
            <div
              style={{
                width: 60,
                height: 60,
                background: "#1f2937",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "2px solid #374151",
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6b7280"
                strokeWidth="1.5"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
            </div>
            <div
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                width: 20,
                height: 20,
                background: "#374151",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <Camera size={10} color="#9ca3af" />
            </div>
          </div>

          {/* Name + email */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 17,
                fontWeight: 700,
                marginBottom: 2,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              Kenneth
            </div>
            <div
              style={{
                fontSize: 12,
                color: "#6b7280",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              e*************h@gmail.com
            </div>
          </div>
        </div>

        {/* KYC row + Verify Now — contained inside card */}
        <div
          style={{
            background: "#0d0a1a",
            border: "1px solid #374151",
            borderRadius: 10,
            padding: "12px 14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            marginBottom: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontSize: 11,
                background: "rgba(245,158,11,0.15)",
                border: "1px solid rgba(245,158,11,0.3)",
                padding: "3px 8px",
                borderRadius: 4,
                color: "#f59e0b",
                fontWeight: 600,
              }}
            >
              {kycStatus === "verified" ? "✓ Verified" : "Not verified"}
            </span>
            <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>
              KYC
            </span>
          </div>
          {kycStatus !== "verified" && (
            <button
              style={{
                padding: "7px 14px",
                background: "#f59e0b",
                border: "none",
                borderRadius: 7,
                color: "#000",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                flexShrink: 0,
                whiteSpace: "nowrap",
              }}
            >
              Verify Now
            </button>
          )}
        </div>

        {/* Action buttons */}
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
        >
          <button
            style={{
              padding: "12px",
              background: "#5b21b6",
              border: "none",
              borderRadius: 10,
              color: "#fff",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <Upload size={15} /> Withdraw
          </button>
          <button
            style={{
              padding: "12px",
              background: "#5b21b6",
              border: "none",
              borderRadius: 10,
              color: "#fff",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <CreditCard size={15} /> Deposit
          </button>
        </div>
      </div>

      {/* Withdrawal limits */}
      <div
        style={{
          background: "#111827",
          border: "1px solid #1f2937",
          borderRadius: 12,
          padding: 16,
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
            Withdrawal Limits
          </div>
          <div style={{ fontSize: 13, color: "#6b7280" }}>
            Daily Withdrawal Limit: $10,000
          </div>
        </div>
        <button
          style={{
            padding: "8px 14px",
            background: "#f59e0b",
            border: "none",
            borderRadius: 8,
            color: "#000",
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          Increase Limits
        </button>
      </div>

      {/* Menu items */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {menuItems.map((item) => (
          <button
            key={item.label}
            style={{
              background: "#111827",
              border: "1px solid #1f2937",
              borderRadius: 12,
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: 14,
              cursor: "pointer",
              width: "100%",
              textAlign: "left",
              color: "#fff",
            }}
          >
            <span style={{ color: "#9ca3af", flexShrink: 0 }}>{item.icon}</span>
            <span style={{ flex: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>
                {item.label}
              </span>
              {item.sub && (
                <span
                  style={{
                    fontSize: 12,
                    color:
                      (item as { subColor?: string }).subColor ?? "#6b7280",
                    marginLeft: 8,
                  }}
                >
                  {item.sub}
                </span>
              )}
            </span>
            <ChevronRight size={16} color="#4b5563" />
          </button>
        ))}

        {/* Sign out */}
        <NextLink
          href="/"
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 12,
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            gap: 14,
            cursor: "pointer",
            textDecoration: "none",
          }}
        >
          <LogOut size={18} color="#ef4444" />
          <span
            style={{ flex: 1, fontSize: 14, fontWeight: 600, color: "#ef4444" }}
          >
            Sign Out
          </span>
          <ChevronRight size={16} color="#4b5563" />
        </NextLink>
      </div>
    </div>
  );
}
