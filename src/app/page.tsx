"use client";

import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  Shield,
  Zap,
  Activity,
  ChevronRight,
  Star,
  CheckCircle,
  ArrowRight,
  Globe,
  Lock,
  Cpu,
} from "lucide-react";
import { useLivePrices } from "@/hooks/useLivePrices";

const strategies = [
  {
    name: "Scalping",
    icon: "⚡",
    returns: "8% – 14%",
    period: "24hrs",
    min: "$100",
    desc: "High-frequency trades capturing small price movements across multiple assets.",
  },
  {
    name: "Swing Trading",
    icon: "📈",
    returns: "15% – 30%",
    period: "7 days",
    min: "$500",
    desc: "Medium-term positions riding momentum trends in crypto and forex pairs.",
  },
  {
    name: "Grid Strategy",
    icon: "🔲",
    returns: "5% – 12%",
    period: "24hrs",
    min: "$250",
    desc: "Automated buy/sell orders placed at set intervals within a defined price range.",
  },
];

const stats = [
  { label: "Total Volume Traded", value: "$2.4B+" },
  { label: "Active Traders", value: "48,200+" },
  { label: "Avg. Monthly Return", value: "18.7%" },
  { label: "Uptime", value: "99.97%" },
];

const features = [
  {
    icon: <Cpu size={22} />,
    title: "Algorithmic Execution",
    desc: "Sub-millisecond order execution with zero emotional bias. Strategies run 24/7 across all market sessions.",
  },
  {
    icon: <Shield size={22} />,
    title: "Risk Management",
    desc: "Built-in stop-loss, take-profit, and drawdown limits protect your capital automatically.",
  },
  {
    icon: <Globe size={22} />,
    title: "Multi-Exchange Support",
    desc: "Connect Bybit, Binance, XTB, and more through secure API integrations.",
  },
  {
    icon: <Lock size={22} />,
    title: "Bank-Grade Security",
    desc: "2FA, IP whitelisting, and encrypted API key storage keep your accounts protected.",
  },
  {
    icon: <Activity size={22} />,
    title: "Real-Time Analytics",
    desc: "Live P&L tracking, performance charts, and detailed trade history at a glance.",
  },
  {
    icon: <Zap size={22} />,
    title: "Demo & Live Accounts",
    desc: "Practice risk-free with a $10,000 demo balance before going live.",
  },
];

const testimonials = [
  {
    name: "Marcus T.",
    role: "Crypto Trader",
    text: "Switched from manual trading six months ago. The scalping bot consistently outperforms what I was doing by hand.",
    stars: 5,
  },
  {
    name: "Sarah K.",
    role: "Forex Investor",
    text: "The risk management features alone are worth it. I sleep well knowing drawdowns are capped automatically.",
    stars: 5,
  },
  {
    name: "James R.",
    role: "Portfolio Manager",
    text: "Clean interface, fast execution, and the demo account let me validate my strategy before risking real capital.",
    stars: 5,
  },
];

export default function LandingPage() {
  const { prices } = useLivePrices(30000);

  return (
    <div style={{ background: "#0a0a0f", minHeight: "100vh", color: "#fff" }}>
      {/* ── NAV ── */}
      <nav
        style={{
          borderBottom: "1px solid #1f2937",
          background: "rgba(10,10,15,0.95)",
          backdropFilter: "blur(12px)",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "0 24px",
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 32,
                height: 32,
                background: "linear-gradient(135deg, #5b21b6, #8b5cf6)",
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 14,
              }}
            >
              QE
            </div>
            <span style={{ fontWeight: 700, fontSize: 18 }}>QuantEdge</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Link
              href="/auth/login"
              style={{
                padding: "8px 16px",
                color: "#9ca3af",
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              style={{
                padding: "8px 20px",
                background: "#5b21b6",
                color: "#fff",
                borderRadius: 8,
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ── PRICE TICKER ── */}
      <div
        style={{
          background: "#0d0a1a",
          borderBottom: "1px solid #1f2937",
          overflow: "hidden",
          padding: "10px 0",
        }}
      >
        <div style={{ display: "flex", gap: 0, whiteSpace: "nowrap" }}>
          {[...prices, ...prices].map((p, i) => (
            <div
              key={i}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "0 32px",
                borderRight: "1px solid #1f2937",
                minWidth: 180,
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 600, color: "#e5e7eb" }}>
                {p.symbol}
              </span>
              <span style={{ fontSize: 13, fontWeight: 700 }}>
                {p.price > 100
                  ? p.price.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : p.price.toFixed(4)}
              </span>
              <span
                style={{
                  fontSize: 12,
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
          ))}
        </div>
      </div>

      {/* ── HERO ── */}
      <section
        style={{
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background image */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url('/hero-bg.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center top",
            backgroundRepeat: "no-repeat",
          }}
        />
        {/* Dark overlay — gradient so bottom blends into page */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to bottom, rgba(0, 0, 0, 0.901) 0%, rgba(10, 10, 15, 0.39) 60%, #0a0a0fed 100%)",
          }}
        />
        {/* Purple tint layer */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at 30% 50%, rgba(91,33,182,0.18) 0%, transparent 65%)",
          }}
        />

        {/* Content */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: 1200,
            margin: "0 auto",
            padding: "100px 24px 80px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 60,
            alignItems: "center",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(91,33,182,0.15)",
                border: "1px solid rgba(139,92,246,0.3)",
                borderRadius: 20,
                padding: "4px 12px",
                fontSize: 12,
                color: "#a78bfa",
                marginBottom: 24,
                fontWeight: 600,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  background: "#10b981",
                  borderRadius: "50%",
                  display: "inline-block",
                }}
              />
              Markets Open · Live Trading Active
            </div>

            <h1
              style={{
                fontSize: "clamp(36px, 5vw, 56px)",
                fontWeight: 800,
                lineHeight: 1.1,
                marginBottom: 20,
              }}
            >
              Trade Smarter with{" "}
              <span className="gradient-text">Algorithmic Precision</span>
            </h1>

            <p
              style={{
                fontSize: 18,
                color: "#9ca3af",
                lineHeight: 1.7,
                marginBottom: 36,
                maxWidth: 480,
              }}
            >
              Institutional-grade trading strategies running 24/7 across crypto
              and forex markets. Set your parameters, deploy your bot, and let
              data drive every decision.
            </p>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link
                href="/auth/signup"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "14px 28px",
                  background: "#5b21b6",
                  color: "#fff",
                  borderRadius: 10,
                  textDecoration: "none",
                  fontWeight: 700,
                  fontSize: 15,
                }}
              >
                Start Free Demo <ArrowRight size={16} />
              </Link>
              <Link
                href="/auth/login"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "14px 28px",
                  background: "transparent",
                  color: "#e5e7eb",
                  border: "1px solid #374151",
                  borderRadius: 10,
                  textDecoration: "none",
                  fontWeight: 600,
                  fontSize: 15,
                }}
              >
                Sign In
              </Link>
            </div>

            <div
              style={{
                display: "flex",
                gap: 24,
                marginTop: 40,
                flexWrap: "wrap",
              }}
            >
              {[
                { label: "No coding required" },
                { label: "Cancel anytime" },
                { label: "$10k demo account" },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    color: "#6b7280",
                    fontSize: 13,
                  }}
                >
                  <CheckCircle size={14} color="#10b981" />
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          {/* Live price cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
            }}
          >
            {prices.slice(0, 6).map((p) => (
              <div
                key={p.symbol}
                style={{
                  background: "#111827",
                  border: "1px solid #1f2937",
                  borderRadius: 12,
                  padding: "16px",
                  transition: "border-color 0.3s",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}
                  >
                    {p.symbol}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      color: p.positive ? "#10b981" : "#ef4444",
                      background: p.positive
                        ? "rgba(16,185,129,0.1)"
                        : "rgba(239,68,68,0.1)",
                      padding: "2px 6px",
                      borderRadius: 4,
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    {p.positive ? "▲" : "▼"} {Math.abs(p.change).toFixed(2)}%
                  </span>
                </div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>
                  {p.price > 100
                    ? `$${p.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : p.price.toFixed(4)}
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* end content wrapper */}
      </section>

      {/* ── STATS BAR ── */}
      <section
        style={{
          background: "linear-gradient(135deg, #0d0a1a, #160a2e)",
          borderTop: "1px solid #1f2937",
          borderBottom: "1px solid #1f2937",
          padding: "40px 24px",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 24,
            textAlign: "center",
          }}
        >
          {stats.map((s) => (
            <div key={s.label}>
              <div
                style={{
                  fontSize: "clamp(24px, 3vw, 36px)",
                  fontWeight: 800,
                  marginBottom: 6,
                }}
              >
                <span className="stat-value">{s.value}</span>
              </div>
              <div style={{ fontSize: 13, color: "#6b7280" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── STRATEGIES ── */}
      <section
        style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 24px" }}
      >
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2
            style={{
              fontSize: "clamp(28px, 4vw, 40px)",
              fontWeight: 800,
              marginBottom: 12,
            }}
          >
            Select Your Strategy
          </h2>
          <p
            style={{
              color: "#6b7280",
              fontSize: 16,
              maxWidth: 500,
              margin: "0 auto",
            }}
          >
            Each strategy is backtested with 3+ years of historical data and
            optimized for current market conditions.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 20,
          }}
        >
          {strategies.map((s, i) => (
            <div
              key={s.name}
              style={{
                background: "#111827",
                border: i === 0 ? "1px solid #5b21b6" : "1px solid #1f2937",
                borderRadius: 16,
                padding: 28,
                position: "relative",
                overflow: "hidden",
              }}
            >
              {i === 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: 12,
                    right: 12,
                    background: "#5b21b6",
                    color: "#fff",
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "3px 8px",
                    borderRadius: 4,
                  }}
                >
                  POPULAR
                </div>
              )}
              <div style={{ fontSize: 32, marginBottom: 16 }}>{s.icon}</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
                {s.name}
              </h3>
              <p
                style={{
                  color: "#6b7280",
                  fontSize: 14,
                  lineHeight: 1.6,
                  marginBottom: 20,
                }}
              >
                {s.desc}
              </p>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <div>
                  <div
                    style={{ fontSize: 11, color: "#6b7280", marginBottom: 2 }}
                  >
                    EST. RETURNS
                  </div>
                  <div
                    style={{ fontSize: 18, fontWeight: 700, color: "#10b981" }}
                  >
                    {s.returns}
                  </div>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>
                    per {s.period}
                  </div>
                </div>
                <div>
                  <div
                    style={{ fontSize: 11, color: "#6b7280", marginBottom: 2 }}
                  >
                    MIN. AMOUNT
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{s.min}</div>
                </div>
              </div>
              <Link
                href="/auth/signup"
                style={{
                  display: "block",
                  marginTop: 20,
                  padding: "10px",
                  background: i === 0 ? "#5b21b6" : "transparent",
                  border: i === 0 ? "none" : "1px solid #374151",
                  borderRadius: 8,
                  color: "#fff",
                  textDecoration: "none",
                  textAlign: "center",
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Get Started{" "}
                <ChevronRight size={14} style={{ display: "inline" }} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section
        style={{
          background: "#0d0a1a",
          borderTop: "1px solid #1f2937",
          borderBottom: "1px solid #1f2937",
          padding: "80px 24px",
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <h2
              style={{
                fontSize: "clamp(28px, 4vw, 40px)",
                fontWeight: 800,
                marginBottom: 12,
              }}
            >
              Built for Serious Traders
            </h2>
            <p style={{ color: "#6b7280", fontSize: 16 }}>
              Every feature designed to maximize performance and minimize risk.
            </p>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 20,
            }}
          >
            {features.map((f) => (
              <div
                key={f.title}
                style={{
                  background: "#111827",
                  border: "1px solid #1f2937",
                  borderRadius: 12,
                  padding: 24,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    background: "rgba(91,33,182,0.15)",
                    border: "1px solid rgba(139,92,246,0.25)",
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#a78bfa",
                    marginBottom: 16,
                  }}
                >
                  {f.icon}
                </div>
                <h4 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
                  {f.title}
                </h4>
                <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.6 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section
        style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 24px" }}
      >
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2
            style={{
              fontSize: "clamp(28px, 4vw, 40px)",
              fontWeight: 800,
              marginBottom: 12,
            }}
          >
            Trusted by Traders Worldwide
          </h2>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 20,
          }}
        >
          {testimonials.map((t) => (
            <div
              key={t.name}
              style={{
                background: "#111827",
                border: "1px solid #1f2937",
                borderRadius: 16,
                padding: 28,
              }}
            >
              <div style={{ display: "flex", gap: 2, marginBottom: 16 }}>
                {Array.from({ length: t.stars }).map((_, i) => (
                  <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />
                ))}
              </div>
              <p
                style={{
                  color: "#d1d5db",
                  fontSize: 14,
                  lineHeight: 1.7,
                  marginBottom: 20,
                }}
              >
                &ldquo;{t.text}&rdquo;
              </p>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{t.name}</div>
                <div style={{ color: "#6b7280", fontSize: 12 }}>{t.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section
        style={{
          background: "linear-gradient(135deg, #2e1065 0%, #160a2e 100%)",
          borderTop: "1px solid #1f2937",
          padding: "80px 24px",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <h2
            style={{
              fontSize: "clamp(28px, 4vw, 44px)",
              fontWeight: 800,
              marginBottom: 16,
              lineHeight: 1.2,
            }}
          >
            Start Trading Algorithmically Today
          </h2>
          <p style={{ color: "#9ca3af", fontSize: 16, marginBottom: 36 }}>
            Open a free demo account with $10,000 virtual balance. No credit
            card required.
          </p>
          <Link
            href="/auth/signup"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "16px 36px",
              background: "#5b21b6",
              color: "#fff",
              borderRadius: 10,
              textDecoration: "none",
              fontWeight: 700,
              fontSize: 16,
            }}
          >
            Create Free Account <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer
        style={{
          borderTop: "1px solid #1f2937",
          padding: "32px 24px",
          textAlign: "center",
          color: "#4b5563",
          fontSize: 13,
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 24,
                height: 24,
                background: "linear-gradient(135deg, #5b21b6, #8b5cf6)",
                borderRadius: 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 10,
                color: "#fff",
              }}
            >
              QE
            </div>
            <span style={{ color: "#6b7280", fontWeight: 600 }}>QuantEdge</span>
          </div>
          <div style={{ color: "#4b5563" }}>
            © 2025 QuantEdge. All rights reserved. Trading involves risk.
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            {["Terms", "Privacy", "Risk Disclosure"].map((item) => (
              <a
                key={item}
                href="#"
                style={{
                  color: "#4b5563",
                  textDecoration: "none",
                  fontSize: 13,
                }}
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
