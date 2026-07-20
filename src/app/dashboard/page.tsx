"use client";

import { useState } from "react";
import {
  BarChart2,
  Briefcase,
  Bot,
  MessageSquare,
  User,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Bell,
  Settings,
  LogOut,
  ChevronLeft,
} from "lucide-react";
import { useLivePrices } from "@/hooks/useLivePrices";
import { useAuth } from "@/hooks/useAuth";
import ChartTab from "./components/ChartTab";
import DealsTab from "./components/DealsTab";
import RobotTab from "./components/RobotTab";
import SupportTab from "./components/SupportTab";
import AccountTab from "./components/AccountTab";
import AccountInfoPage from "./account-information/page";
import ManagerPage from "./account-manager/page";
import TransactionsPage from "./transactions/page";
import IdentityPage from "./identity-verification/page";
import ReferralsPage from "./referrals/page";
import ConnectedBrokersPage from "./connected-brokers/page";
import ConnectWalletPage from "./connect-your-wallet/page";
import LanguagePage from "./language/page";
import WithdrawalLimitsPage from "./withdrawal-limits/page";
import Link from "next/link";

const tabs = [
  { id: "chart", label: "Chart", icon: BarChart2 },
  { id: "deals", label: "Deals", icon: Briefcase },
  { id: "robot", label: "Robot", icon: Bot },
  { id: "support", label: "Support", icon: MessageSquare },
  { id: "account", label: "Account", icon: User },
];

function formatPrice(price: number) {
  return price >= 100
    ? `$${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : price.toFixed(4);
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("chart");
  const { prices } = useLivePrices(15000);
  const { user, logout, reloadUser } = useAuth();

  const renderTab = () => {
    switch (activeTab) {
      case "chart":
        return <ChartTab />;
      case "deals":
        return <DealsTab />;
      case "transactions":
        return <TransactionsPage />;
      case "security":
        return <SupportTab />; // reuse SupportTab for security if needed
      case "robot":
        return <RobotTab />;
      case "support":
        return <SupportTab />;
      case "account":
        return (
          <AccountTab
            user={user}
            logout={logout}
            reloadUser={reloadUser}
            onSelect={(s) => setActiveTab(s)}
          />
        );
      case "account-information":
        return <AccountInfoPage />;
      case "account-manager":
        return <ManagerPage />;
      case "identity-verification":
        return <IdentityPage />;
      case "referrals":
        return <ReferralsPage />;
      case "connected-brokers":
        return <ConnectedBrokersPage />;
      case "connect-your-wallet":
        return <ConnectWalletPage />;
      case "language":
        return <LanguagePage />;
      case "withdrawal-limits":
        return <WithdrawalLimitsPage />;
      default:
        return <ChartTab />;
    }
  };

  return (
    <>
      {/* ─── DESKTOP LAYOUT (≥1024px) ─── */}
      <div className="dash-desktop">
        {/* Left sidebar */}
        <aside className="dash-sidebar">
          {/* Logo */}
          <div
            style={{
              padding: "24px 20px 20px",
              borderBottom: "1px solid #1f2937",
            }}
          >
            <Link
              href="/"
              style={{
                textDecoration: "none",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  background: "#fff",
                  // background: "linear-gradient(135deg, #5b21b6, #8b5cf6)",
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: 16,
                  color: "#fff",
                }}
              >
                <img
                  src="/logo.png"
                  alt="BitEx AI Logo"
                  width={50}
                  height={50}
                />
              </div>
              <span style={{ fontWeight: 700, fontSize: 17, color: "#fff" }}>
                BitEx AI
              </span>
            </Link>
          </div>

          {/* Account balances */}
          <div style={{ padding: "16px", borderBottom: "1px solid #1f2937" }}>
            <div
              style={{
                background: "#111827",
                border: "1px solid #374151",
                borderRadius: 10,
                padding: "12px 14px",
                marginBottom: 8,
              }}
            >
              <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 3 }}>
                Demo Account
              </div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>$10,000.00</div>
            </div>
            <div
              style={{
                background: "#111827",
                border: "1px solid #374151",
                borderRadius: 10,
                padding: "12px 14px",
                marginBottom: 10,
              }}
            >
              <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 3 }}>
                Live Account
              </div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>$0.00</div>
            </div>
            <button
              style={{
                width: "100%",
                padding: "10px",
                background: "#5b21b6",
                border: "none",
                borderRadius: 8,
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
              <CreditCard size={14} /> Deposit
            </button>
          </div>

          {/* Nav */}
          <nav style={{ padding: "12px 10px", flex: 1 }}>
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "11px 12px",
                    marginBottom: 2,
                    background: active ? "rgba(91,33,182,0.2)" : "transparent",
                    border: active
                      ? "1px solid rgba(91,33,182,0.4)"
                      : "1px solid transparent",
                    borderRadius: 10,
                    color: active ? "#a78bfa" : "#6b7280",
                    cursor: "pointer",
                    fontSize: 14,
                    fontWeight: active ? 700 : 500,
                    transition: "all 0.15s",
                    textAlign: "left",
                  }}
                >
                  <Icon size={18} strokeWidth={active ? 2.5 : 1.8} />
                  {t.label}
                  {active && (
                    <div
                      style={{
                        marginLeft: "auto",
                        width: 6,
                        height: 6,
                        background: "#5b21b6",
                        borderRadius: "50%",
                      }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom actions */}
          <div style={{ padding: "12px 10px", borderTop: "1px solid #1f2937" }}>
            {[{ icon: <Settings size={16} />, label: "Settings" }].map(
              (item) => (
                <button
                  key={item.label}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    background: "transparent",
                    border: "none",
                    color: "#6b7280",
                    cursor: "pointer",
                    fontSize: 13,
                    borderRadius: 8,
                    marginBottom: 2,
                  }}
                >
                  {item.icon} {item.label}
                </button>
              ),
            )}
            <Link
              href="/"
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                background: "transparent",
                border: "none",
                color: "#ef4444",
                cursor: "pointer",
                fontSize: 13,
                borderRadius: 8,
                textDecoration: "none",
              }}
            >
              <LogOut size={16} /> Sign Out
            </Link>
          </div>
        </aside>

        {/* Main content */}
        <main className="dash-main">
          {/* Top bar */}
          <div
            style={{
              height: 60,
              borderBottom: "1px solid #1f2937",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 24px",
              background: "#0a0a0f",
              position: "sticky",
              top: 0,
              zIndex: 30,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {!["chart", "deals", "robot", "support", "account"].includes(
                activeTab,
              ) && (
                <button
                  onClick={() => setActiveTab("account")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "6px 10px",
                    background: "transparent",
                    border: "1px solid transparent",
                    color: "#cbd5e1",
                    cursor: "pointer",
                    borderRadius: 8,
                  }}
                >
                  <ChevronLeft size={16} /> Back
                </button>
              )}
              <div>
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    textTransform: "capitalize",
                  }}
                >
                  {activeTab}
                </span>
                <span
                  style={{ fontSize: 12, color: "#6b7280", marginLeft: 10 }}
                >
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                style={{
                  background: "none",
                  border: "none",
                  color: "#6b7280",
                  cursor: "pointer",
                  position: "relative",
                  padding: 4,
                }}
              >
                <Bell size={18} />
                <span
                  style={{
                    position: "absolute",
                    top: 2,
                    right: 2,
                    width: 7,
                    height: 7,
                    background: "#ef4444",
                    borderRadius: "50%",
                  }}
                />
              </button>
              <div
                style={{
                  width: 34,
                  height: 34,
                  background: "linear-gradient(135deg,#5b21b6,#8b5cf6)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {user?.firstName && user?.lastName
                  ? user.firstName[0] + user.lastName[0].toUpperCase()
                  : "U"}
              </div>
            </div>
          </div>

          {/* Tab content */}
          <div style={{ padding: "0", overflowY: "auto" }}>{renderTab()}</div>
        </main>

        {/* Right panel — live prices */}
        <aside className="dash-right">
          <div
            style={{
              padding: "20px 16px 12px",
              borderBottom: "1px solid #1f2937",
            }}
          >
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#6b7280",
                textTransform: "uppercase",
                letterSpacing: "0.07em",
              }}
            >
              Live Markets
            </div>
          </div>
          <div style={{ padding: "8px 0", overflowY: "auto", flex: 1 }}>
            {prices.map((p) => (
              <div
                key={p.symbol}
                style={{
                  padding: "11px 16px",
                  borderBottom: "1px solid #1f2937",
                  cursor: "pointer",
                }}
                onClick={() => setActiveTab("chart")}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 4,
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    {p.symbol}
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: p.positive ? "#10b981" : "#ef4444",
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    {p.positive ? (
                      <TrendingUp size={11} />
                    ) : (
                      <TrendingDown size={11} />
                    )}
                    {p.positive ? "+" : ""}
                    {p.change.toFixed(2)}%
                  </span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 800 }}>
                  {formatPrice(p.price)}
                </div>
                <div style={{ fontSize: 10, color: "#4b5563", marginTop: 2 }}>
                  Vol: {p.volume}
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* ─── MOBILE LAYOUT (<1024px) ─── */}
      <div className="dash-mobile">
        {/* Mobile top bar */}
        <div
          style={{
            background: "#0a0a0f",
            borderBottom: "1px solid #1f2937",
            padding: "10px 14px",
            display: "flex",
            alignItems: "center",
            gap: 8,
            position: "sticky",
            top: 0,
            zIndex: 40,
          }}
        >
          <button
            style={{
              flex: 1,
              padding: "9px 12px",
              background: "#111827",
              border: "1px solid #374151",
              borderRadius: 9,
              color: "#fff",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 1 }}>
              Demo account
            </div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>$10,000.00</div>
          </button>
          <button
            style={{
              flex: 1,
              padding: "9px 12px",
              background: "#111827",
              border: "1px solid #374151",
              borderRadius: 9,
              color: "#fff",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 1 }}>
              Live account
            </div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>$0.00</div>
          </button>
          <button
            style={{
              padding: "9px 16px",
              background: "#5b21b6",
              border: "none",
              borderRadius: 9,
              color: "#fff",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 5,
              flexShrink: 0,
            }}
          >
            <CreditCard size={13} /> Deposit
          </button>
        </div>

        {/* Mobile content */}
        <main style={{ paddingBottom: 70 }}>{renderTab()}</main>

        {/* Mobile bottom nav */}
        <nav
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            background: "#0d0a1a",
            borderTop: "1px solid #1f2937",
            display: "flex",
            zIndex: 50,
          }}
        >
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                style={{
                  flex: 1,
                  padding: "11px 4px 8px",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 3,
                  color: active ? "#a78bfa" : "#4b5563",
                  position: "relative",
                }}
              >
                <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
                <span style={{ fontSize: 10, fontWeight: active ? 700 : 500 }}>
                  {t.label}
                </span>
                {active && (
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: 28,
                      height: 2,
                      background: "#5b21b6",
                      borderRadius: 1,
                    }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <style>{`
        .dash-desktop {
          display: none;
        }
        .dash-mobile {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          background: #0a0a0f;
        }
        @media (min-width: 1024px) {
          .dash-desktop {
            display: flex;
            height: 100vh;
            overflow: hidden;
            background: #0a0a0f;
          }
          .dash-mobile {
            display: none;
          }
          .dash-sidebar {
            width: 220px;
            flex-shrink: 0;
            border-right: 1px solid #1f2937;
            display: flex;
            flex-direction: column;
            height: 100vh;
            overflow: hidden;
            background: #0d0a1a;
          }
          .dash-main {
            flex: 1;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            min-width: 0;
          }
          .dash-main > div:last-child {
            flex: 1;
            overflow-y: auto;
          }
          .dash-right {
            width: 220px;
            flex-shrink: 0;
            border-left: 1px solid #1f2937;
            display: flex;
            flex-direction: column;
            height: 100vh;
            overflow: hidden;
            background: #0d0a1a;
          }
        }
      `}</style>
    </>
  );
}
