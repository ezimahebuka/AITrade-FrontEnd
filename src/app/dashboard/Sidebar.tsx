"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart3,
  CreditCard,
  Globe,
  Home,
  Link2,
  Lock,
  ShieldCheck,
  User,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";

const navItems = [
  { label: "Overview", href: "/dashboard", icon: Home },
  { label: "Deals", href: "/dashboard/deals", icon: BarChart3 },
  { label: "Transactions", href: "/dashboard/transactions", icon: Activity },
  { label: "Security", href: "/dashboard/security", icon: Lock },
  {
    label: "Identity Verification",
    href: "/dashboard/identity-verification",
    icon: UserCheck,
  },
  { label: "Referrals", href: "/dashboard/referrals", icon: Users },
  {
    label: "Connected Brokers",
    href: "/dashboard/connected-brokers",
    icon: Link2,
  },
  {
    label: "Connect Your Wallet",
    href: "/dashboard/connect-your-wallet",
    icon: Wallet,
  },
  {
    label: "Account Information",
    href: "/dashboard/account-information",
    icon: User,
  },
  {
    label: "Account Manager",
    href: "/dashboard/account-manager",
    icon: ShieldCheck,
  },
  { label: "Language", href: "/dashboard/language", icon: Globe },
  {
    label: "Withdrawal Limits",
    href: "/dashboard/withdrawal-limits",
    icon: CreditCard,
  },
  { label: "Deposit", href: "/dashboard/deposit", icon: ArrowUpCircle },
  { label: "Withdraw", href: "/dashboard/withdraw", icon: ArrowDownCircle },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 280,
        minWidth: 280,
        background: "#090b12",
        borderRight: "1px solid #1f2937",
        display: "flex",
        flexDirection: "column",
        padding: "24px 18px",
        color: "#e5e7eb",
      }}
    >
      <div style={{ marginBottom: 32 }}>
        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.02em",
            marginBottom: 6,
          }}
        >
          BitEx AI
        </div>
        <div style={{ fontSize: 13, color: "#9ca3af" }}>
          Professional trading dashboard
        </div>
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 14px",
                  borderRadius: 14,
                  background: active ? "rgba(91,33,182,0.18)" : "transparent",
                  border: active
                    ? "1px solid rgba(91,33,182,0.35)"
                    : "1px solid transparent",
                  color: active ? "#d8b4fe" : "#cbd5e1",
                  cursor: "pointer",
                  transition: "background 0.2s, border 0.2s",
                }}
              >
                <Icon size={18} />
                <span style={{ fontSize: 14, fontWeight: 600 }}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
