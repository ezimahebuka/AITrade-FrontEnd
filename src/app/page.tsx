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
  Menu,
  X,
} from "lucide-react";
import { useLivePrices } from "@/hooks/useLivePrices";
import { useState } from "react";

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div style={{ background: "#0a0a0f", minHeight: "100vh", color: "#fff" }}>
      {/* ── NAV ── */}
      <nav className="lp-nav">
        <div className="lp-container lp-nav-inner">
          {/* Logo */}
          <Link
            href="/"
            style={{
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                background: "#fff",
                // background: "linear-gradient(135deg,#5b21b6,#8b5cf6)",
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 14,
                color: "#fff",
                flexShrink: 0,
              }}
            >
              <img src="/logo.png" alt="BitEx AI Logo" width={50} height={50} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 18, color: "#fff" }}>
              BitEx AI
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="lp-nav-links">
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

          {/* Mobile hamburger */}
          <button
            className="lp-hamburger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: "none",
              border: "none",
              color: "#9ca3af",
              cursor: "pointer",
              padding: 4,
            }}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div
            style={{
              borderTop: "1px solid #1f2937",
              padding: "16px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 10,
              background: "rgba(10,10,15,0.98)",
            }}
          >
            <Link
              href="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                padding: "12px 16px",
                color: "#d1d5db",
                textDecoration: "none",
                fontSize: 15,
                fontWeight: 500,
                background: "#111827",
                borderRadius: 8,
              }}
            >
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                padding: "12px 16px",
                background: "#5b21b6",
                color: "#fff",
                borderRadius: 8,
                textDecoration: "none",
                fontSize: 15,
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              Get Started Free
            </Link>
          </div>
        )}
      </nav>

      {/* ── PRICE TICKER ── */}
      <div
        style={{
          background: "#0d0a1a",
          borderBottom: "1px solid #1f2937",
          overflow: "hidden",
          padding: "9px 0",
        }}
      >
        <div className="lp-ticker-track">
          {[...prices, ...prices].map((p, i) => (
            <div key={i} className="lp-ticker-item">
              <span style={{ fontSize: 12, fontWeight: 600, color: "#e5e7eb" }}>
                {p.symbol}
              </span>
              <span style={{ fontSize: 12, fontWeight: 700 }}>
                {p.price > 100
                  ? p.price.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : p.price.toFixed(4)}
              </span>
              <span
                style={{
                  fontSize: 11,
                  color: p.positive ? "#10b981" : "#ef4444",
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                {p.positive ? (
                  <TrendingUp size={10} />
                ) : (
                  <TrendingDown size={10} />
                )}
                {p.positive ? "+" : ""}
                {p.change.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── HERO ── */}
      <section style={{ position: "relative", overflow: "hidden" }}>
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
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0.82) 0%, rgba(10,10,15,0.75) 60%, #0a0a0f 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at 30% 50%, rgba(91,33,182,0.18) 0%, transparent 65%)",
          }}
        />

        <div
          className="lp-container lp-hero-grid"
          style={{ position: "relative", zIndex: 1 }}
        >
          {/* Left — copy */}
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
                marginBottom: 20,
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
                fontSize: "clamp(32px, 5vw, 56px)",
                fontWeight: 800,
                lineHeight: 1.1,
                marginBottom: 18,
              }}
            >
              Trade Smarter with{" "}
              <span className="gradient-text">Algorithmic Precision</span>
            </h1>

            <p
              style={{
                fontSize: "clamp(15px, 2vw, 18px)",
                color: "#9ca3af",
                lineHeight: 1.7,
                marginBottom: 32,
                maxWidth: 480,
              }}
            >
              Institutional-grade trading strategies running 24/7 across crypto
              and forex markets. Deploy your bot and let data drive every
              decision.
            </p>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link
                href="/auth/signup"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "13px 26px",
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
                  padding: "13px 26px",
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
                gap: 20,
                marginTop: 28,
                flexWrap: "wrap",
              }}
            >
              {[
                "No coding required",
                "Cancel anytime",
                "$10k demo account",
              ].map((label) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    color: "#6b7280",
                    fontSize: 13,
                  }}
                >
                  <CheckCircle size={13} color="#10b981" /> {label}
                </div>
              ))}
            </div>
          </div>

          {/* Right — live price cards */}
          <div className="lp-price-grid">
            {prices.slice(0, 6).map((p) => (
              <div
                key={p.symbol}
                style={{
                  background: "rgba(17,24,39,0.85)",
                  border: "1px solid #1f2937",
                  borderRadius: 12,
                  padding: "14px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 6,
                  }}
                >
                  <span
                    style={{ fontSize: 11, color: "#6b7280", fontWeight: 600 }}
                  >
                    {p.symbol}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      color: p.positive ? "#10b981" : "#ef4444",
                      background: p.positive
                        ? "rgba(16,185,129,0.1)"
                        : "rgba(239,68,68,0.1)",
                      padding: "2px 5px",
                      borderRadius: 4,
                      fontWeight: 600,
                    }}
                  >
                    {p.positive ? "▲" : "▼"} {Math.abs(p.change).toFixed(2)}%
                  </span>
                </div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>
                  {p.price > 100
                    ? `$${p.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : p.price.toFixed(4)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section
        style={{
          background: "linear-gradient(135deg,#0d0a1a,#160a2e)",
          borderTop: "1px solid #1f2937",
          borderBottom: "1px solid #1f2937",
          padding: "36px 24px",
        }}
      >
        <div className="lp-container lp-stats-grid">
          {stats.map((s) => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: "clamp(22px, 3vw, 34px)",
                  fontWeight: 800,
                  marginBottom: 4,
                }}
              >
                <span className="stat-value">{s.value}</span>
              </div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── STRATEGIES ── */}
      {/* <section style={{ padding: "70px 0" }}>
        <div className="lp-container">
          <div style={{ textAlign: "center", marginBottom: 44 }}>
            <h2
              style={{
                fontSize: "clamp(24px, 4vw, 38px)",
                fontWeight: 800,
                marginBottom: 10,
              }}
            >
              Select Your Strategy
            </h2>
            <p
              style={{
                color: "#6b7280",
                fontSize: 15,
                maxWidth: 480,
                margin: "0 auto",
                lineHeight: 1.6,
              }}
            >
              Backtested with 3+ years of historical data and optimised for
              current market conditions.
            </p>
          </div>
          <div className="lp-3col-grid">
            {strategies.map((s, i) => (
              <div
                key={s.name}
                style={{
                  background: "#111827",
                  border: i === 0 ? "1px solid #5b21b6" : "1px solid #1f2937",
                  borderRadius: 16,
                  padding: 24,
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
                      fontSize: 10,
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: 4,
                    }}
                  >
                    POPULAR
                  </div>
                )}
                <div style={{ fontSize: 30, marginBottom: 12 }}>{s.icon}</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
                  {s.name}
                </h3>
                <p
                  style={{
                    color: "#6b7280",
                    fontSize: 13,
                    lineHeight: 1.6,
                    marginBottom: 16,
                  }}
                >
                  {s.desc}
                </p>
                <div
                  style={{
                    display: "flex",
                    gap: 20,
                    marginBottom: 16,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 10,
                        color: "#6b7280",
                        marginBottom: 2,
                      }}
                    >
                      EST. RETURNS
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 700,
                        color: "#10b981",
                      }}
                    >
                      {s.returns}
                    </div>
                    <div style={{ fontSize: 10, color: "#6b7280" }}>
                      per {s.period}
                    </div>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 10,
                        color: "#6b7280",
                        marginBottom: 2,
                      }}
                    >
                      MIN. AMOUNT
                    </div>
                    <div style={{ fontSize: 17, fontWeight: 700 }}>{s.min}</div>
                  </div>
                </div>
                <Link
                  href="/auth/signup"
                  style={{
                    display: "block",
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
                  <ChevronRight size={13} style={{ display: "inline" }} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* ── FEATURES ── */}
      <section
        style={{
          background: "#0d0a1a",
          borderTop: "1px solid #1f2937",
          borderBottom: "1px solid #1f2937",
          padding: "70px 0",
        }}
      >
        <div className="lp-container">
          <div style={{ textAlign: "center", marginBottom: 44 }}>
            <h2
              style={{
                fontSize: "clamp(24px, 4vw, 38px)",
                fontWeight: 800,
                marginBottom: 10,
              }}
            >
              Built for Serious Traders
            </h2>
            <p style={{ color: "#6b7280", fontSize: 15 }}>
              Every feature designed to maximise performance and minimise risk.
            </p>
          </div>
          <div className="lp-3col-grid">
            {features.map((f) => (
              <div
                key={f.title}
                style={{
                  background: "#111827",
                  border: "1px solid #1f2937",
                  borderRadius: 12,
                  padding: 22,
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    background: "rgba(91,33,182,0.15)",
                    border: "1px solid rgba(139,92,246,0.25)",
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#a78bfa",
                    marginBottom: 14,
                  }}
                >
                  {f.icon}
                </div>
                <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
                  {f.title}
                </h4>
                <p style={{ color: "#6b7280", fontSize: 13, lineHeight: 1.6 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ padding: "70px 0" }}>
        <div className="lp-container">
          <div style={{ textAlign: "center", marginBottom: 44 }}>
            <h2
              style={{
                fontSize: "clamp(24px, 4vw, 38px)",
                fontWeight: 800,
                marginBottom: 10,
              }}
            >
              Trusted by Traders Worldwide
            </h2>
          </div>
          <div className="lp-3col-grid">
            {testimonials.map((t) => (
              <div
                key={t.name}
                style={{
                  background: "#111827",
                  border: "1px solid #1f2937",
                  borderRadius: 16,
                  padding: 24,
                }}
              >
                <div style={{ display: "flex", gap: 2, marginBottom: 12 }}>
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} size={13} fill="#f59e0b" color="#f59e0b" />
                  ))}
                </div>
                <p
                  style={{
                    color: "#d1d5db",
                    fontSize: 14,
                    lineHeight: 1.7,
                    marginBottom: 16,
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
        </div>
      </section>

      {/* ── CTA ── */}
      <section
        style={{
          background: "linear-gradient(135deg,#2e1065 0%,#160a2e 100%)",
          borderTop: "1px solid #1f2937",
          padding: "70px 24px",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: 580, margin: "0 auto" }}>
          <h2
            style={{
              fontSize: "clamp(24px, 4vw, 42px)",
              fontWeight: 800,
              marginBottom: 14,
              lineHeight: 1.2,
            }}
          >
            Start Trading Algorithmically Today
          </h2>
          <p
            style={{
              color: "#9ca3af",
              fontSize: 15,
              marginBottom: 32,
              lineHeight: 1.6,
            }}
          >
            Open a free demo account with $10,000 virtual balance. No credit
            card required.
          </p>
          <Link
            href="/auth/signup"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "14px 32px",
              background: "#5b21b6",
              color: "#fff",
              borderRadius: 10,
              textDecoration: "none",
              fontWeight: 700,
              fontSize: 15,
            }}
          >
            Create Free Account <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: "1px solid #1f2937", padding: "28px 24px" }}>
        <div className="lp-container lp-footer-inner">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 22,
                height: 22,
                background: "#fff",
                // background: "linear-gradient(135deg,#5b21b6,#8b5cf6)",
                borderRadius: 5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 9,
                color: "#fff",
              }}
            >
              <img src="/logo.png" alt="BitEx AI Logo" width={20} height={20} />
            </div>
            <span style={{ color: "#6b7280", fontWeight: 600, fontSize: 13 }}>
              BitEx AI
            </span>
          </div>
          <div style={{ color: "#4b5563", fontSize: 12, textAlign: "center" }}>
            © {new Date().getFullYear()} BitEx AI. All rights reserved. Trading
            involves risk.
          </div>
          <div
            style={{
              display: "flex",
              gap: 16,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {["Terms", "Privacy", "Risk Disclosure"].map((item) => (
              <a
                key={item}
                href="#"
                style={{
                  color: "#4b5563",
                  textDecoration: "none",
                  fontSize: 12,
                }}
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </footer>

      {/* ── RESPONSIVE STYLES ── */}
      <style>{`
        /* Base */
        .lp-container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }

        /* Nav */
        .lp-nav {
          border-bottom: 1px solid #1f2937;
          background: rgba(10,10,15,0.97);
          backdrop-filter: blur(12px);
          position: sticky; top: 0; z-index: 50;
        }
        .lp-nav-inner {
          height: 64px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .lp-nav-links { display: flex; align-items: center; gap: 8px; }
        .lp-hamburger { display: none; }

        /* Ticker */
        .lp-ticker-track {
          display: flex; white-space: nowrap;
          animation: lp-ticker 40s linear infinite;
        }
        .lp-ticker-track:hover { animation-play-state: paused; }
        .lp-ticker-item {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 0 24px; border-right: 1px solid #1f2937; min-width: 160px;
        }
        @keyframes lp-ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        /* Hero */
        .lp-hero-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 56px;
          align-items: center;
          padding-top: 96px;
          padding-bottom: 80px;
        }
        .lp-price-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        /* Stats */
        .lp-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }

        /* 3-col grids */
        .lp-3col-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
        }

        /* Footer */
        .lp-footer-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px;
        }

        /* ── TABLET ≤ 900px ── */
        @media (max-width: 900px) {
          .lp-stats-grid { grid-template-columns: repeat(2, 1fr); gap: 16px; }
          .lp-3col-grid  { grid-template-columns: repeat(2, 1fr); }
          .lp-hero-grid  {
            grid-template-columns: 1fr;
            gap: 40px;
            padding-top: 72px;
            padding-bottom: 60px;
          }
          .lp-price-grid { grid-template-columns: repeat(3, 1fr); }
        }

        /* ── MOBILE ≤ 600px ── */
        @media (max-width: 600px) {
          .lp-nav-links  { display: none; }
          .lp-hamburger  { display: block; }

          .lp-hero-grid  {
            padding-top: 52px;
            padding-bottom: 48px;
            gap: 32px;
          }
          .lp-price-grid { grid-template-columns: repeat(2, 1fr); gap: 8px; }

          .lp-stats-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }

          .lp-3col-grid  { grid-template-columns: 1fr; }

          .lp-footer-inner {
            flex-direction: column;
            align-items: center;
            text-align: center;
            gap: 12px;
          }

          .lp-ticker-item { min-width: 140px; padding: 0 16px; }
        }
      `}</style>
    </div>
  );
}
