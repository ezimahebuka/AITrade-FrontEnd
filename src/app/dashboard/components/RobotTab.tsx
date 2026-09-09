"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Square, Info } from "lucide-react";
import type { AuthUser } from "@/services/auth";
import TradingViewWidget from "./TradingViewWidget";

// Map robot pair names → TradingView tickers
const TV_SYMBOL_MAP: Record<string, string> = {
  "BTC/USD": "BINANCE:BTCUSDT",
  "ETH/USD": "BINANCE:ETHUSDT",
  "SOL/USD": "BINANCE:SOLUSDT",
  "BNB/USD": "BINANCE:BNBUSDT",
  "XAU/USD": "OANDA:XAUUSD",
  "EUR/USD": "FX:EURUSD",
  "GBP/USD": "FX:GBPUSD",
  "USD/JPY": "FX:USDJPY",
  "XRP/USD": "BINANCE:XRPUSDT",
  "LTC/USD": "BINANCE:LTCUSDT",
  "ADA/USD": "BINANCE:ADAUSDT",
};

const strategies = [
  {
    id: "scalping",
    name: "Scalping",
    icon: "⚡",
    returnRange: "8% – 14%",
    period: "24hrs",
    min: 100,
    profitInterval: "Every 5 mins",
    capital: "Returned after trade",
    desc: "Quick entries and exits on high momentum moves. Minimum Amount: $100",
  },
  {
    id: "swing",
    name: "Swing Trading",
    icon: "📈",
    returnRange: "15% – 30%",
    period: "7 days",
    min: 500,
    profitInterval: "Every 5 mins",
    capital: "Returned after trade",
    desc: "Catches medium-term momentum across crypto and forex. Minimum Amount: $500",
  },
  {
    id: "grid",
    name: "Grid Strategy",
    icon: "🔲",
    returnRange: "5% – 12%",
    period: "24hrs",
    min: 250,
    profitInterval: "Every 5 mins",
    capital: "Returned after trade",
    desc: "Automated buy/sell grid orders around a range. Minimum Amount: $250",
  },
];

interface RobotState {
  active: boolean;
  strategy: string;
  amount: number;
  accountType: string;
  pair: string;
  side: string;
  profitIntervalMinutes: number;
  targetReturnPercent: number;
  totalProfit: number;
  startedAt: string;
  endsAt: string;
  status: string;
}

const formatCurrency = (value: number | string) => {
  const amount = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(amount)) return "$0";
  return `$${amount.toFixed(2)}`;
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  });
};

interface RobotTabProps {
  user: AuthUser | null;
  reloadUser: () => Promise<void>;
}

export default function RobotTab({ user, reloadUser }: RobotTabProps) {
  const [account, setAccount] = useState<"DEMO" | "LIVE">("DEMO");
  const [tradeAmount, setTradeAmount] = useState("");
  const [selectedStrategy, setSelectedStrategy] = useState(strategies[0]);
  const [robotState, setRobotState] = useState<RobotState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [popupMessage, setPopupMessage] = useState<string | null>(null);
  const [loadingState, setLoadingState] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  // removed canvas refs — now using TradingView widget

  const estimatedLow = tradeAmount
    ? (parseFloat(tradeAmount) * 0.08).toFixed(2)
    : "0";
  const estimatedHigh = tradeAmount
    ? (parseFloat(tradeAmount) * 0.14).toFixed(2)
    : "0";

  useEffect(() => {
    async function fetchRobot() {
      setLoadingState(true);
      try {
        const res = await fetch("/api/dashboard/robot", {
          method: "GET",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) throw new Error("Failed to load robot status.");
        const data = await res.json();
        if (data.robotState) {
          setRobotState(data.robotState);
          setIsRunning(data.robotState.active);
          if (data.robotState.amount)
            setTradeAmount(data.robotState.amount.toString());
          const strategy = strategies.find(
            (s) => s.id === data.robotState.strategy,
          );
          if (strategy) setSelectedStrategy(strategy);
          setAccount(data.robotState.accountType === "LIVE" ? "LIVE" : "DEMO");
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load robot status.",
        );
      } finally {
        setLoadingState(false);
      }
    }
    fetchRobot();
  }, []);

  // Poll robot status while active so balances update automatically when settlement occurs
  const prevActiveRef = useRef<boolean>(false);
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    async function poll() {
      try {
        const res = await fetch("/api/dashboard/robot", {
          method: "GET",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.robotState) {
          const wasActive = prevActiveRef.current;
          setRobotState(data.robotState);
          setIsRunning(data.robotState.active);
          if (data.robotState.amount)
            setTradeAmount(data.robotState.amount.toString());
          const strategy = strategies.find(
            (s) => s.id === data.robotState.strategy,
          );
          if (strategy) setSelectedStrategy(strategy);
          setAccount(data.robotState.accountType === "LIVE" ? "LIVE" : "DEMO");

          // If it was active and now completed, refresh user balances
          if (wasActive && !data.robotState.active) {
            await reloadUser();
          }
          prevActiveRef.current = data.robotState.active;
        }
      } catch (e) {
        // ignore polling errors
      }
    }

    if (robotState?.active) {
      // start polling every 5 seconds
      timer = setInterval(poll, 5000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [robotState?.active, reloadUser]);

  // (canvas animation removed — TradingView widget used instead)
  const runRobot = async (action: "start" | "stop") => {
    setError(null);
    if (action === "start") {
      if (!tradeAmount || parseFloat(tradeAmount) <= 0) {
        setError("Enter a valid trade amount before starting the robot.");
        return;
      }
      if (parseFloat(tradeAmount) < selectedStrategy.min) {
        setError(
          `The selected strategy requires at least $${selectedStrategy.min}.`,
        );
        return;
      }
    }

    try {
      if (action === "start") {
        if (!user) {
          setError("Unable to verify account.");
          return;
        }

        const amount = Number(tradeAmount);
        const balanceAvailable =
          account === "LIVE"
            ? Number(user.liveBalance ?? 0)
            : Number(user.demoBalance ?? 0);

        if (balanceAvailable < amount) {
          const accountLabel = account === "LIVE" ? "live" : "demo";
          setPopupMessage(
            `Insufficient ${accountLabel} balance. Please deposit funds or switch to demo account to start trading.`,
          );
          return;
        }
      }

      const res = await fetch("/api/dashboard/robot", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          strategy: selectedStrategy.id,
          amount: Number(tradeAmount),
          accountType: account,
        }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Unable to update robot state.");
      setRobotState(data.robotState);
      setIsRunning(data.robotState.active);
      if (action === "start") {
        setTradeAmount(data.robotState.amount.toString());
        await reloadUser();
      }
      if (action === "stop") {
        await reloadUser();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update robot state.",
      );
    }
  };

  const robotProgress = useMemo(() => {
    if (!robotState) return 0;
    const now = Date.now();
    const started = new Date(robotState.startedAt).getTime();
    const ends = new Date(robotState.endsAt).getTime();
    const elapsed = Math.max(0, now - started);
    return Math.min(100, Math.round((elapsed / (ends - started)) * 100));
  }, [robotState]);

  const completedRate = useMemo(() => {
    if (!robotState) return 0;
    return Math.min(100, Math.max(0, robotProgress));
  }, [robotProgress, robotState]);

  const chartLabel = robotState?.pair
    ? `${robotState.pair} · ${robotState.side}`
    : "Market pair selected by robot";

  return (
    <div style={{ padding: "20px 16px 80px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>
            AI Trading Robot
          </h2>
          <p style={{ color: "#9ca3af", margin: 0, fontSize: 14 }}>
            Build your own auto-trade bot. It selects a market and captures
            profit every 5 minutes for 24 hours.
          </p>
        </div>
        <button
          onClick={() => setShowInfo(!showInfo)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "#111827",
            border: "1px solid #374151",
            borderRadius: 12,
            padding: "10px 14px",
            color: "#9ca3af",
            cursor: "pointer",
          }}
        >
          <Info size={16} /> How it works
        </button>
      </div>

      {showInfo && (
        <div
          style={{
            background: "rgba(91,33,182,0.08)",
            border: "1px solid rgba(91,33,182,0.2)",
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
            color: "#93c5fd",
            fontSize: 14,
            lineHeight: 1.6,
          }}
        >
          Once the robot starts, it reserves the trade amount and selects a
          market. The bot takes profit every 5 minutes and runs for 24 hours.
          Profit events are added to your Deals and Transaction history.
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 14,
          marginBottom: 20,
        }}
      >
        <div>
          <label
            style={{
              fontSize: 13,
              color: "#9ca3af",
              display: "block",
              marginBottom: 8,
            }}
          >
            Trade Amount
          </label>
          <div style={{ position: "relative" }}>
            <span
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#6b7280",
                fontWeight: 700,
              }}
            >
              $
            </span>
            <input
              type="number"
              value={tradeAmount}
              onChange={(e) => setTradeAmount(e.target.value)}
              placeholder="0"
              disabled={robotState?.active}
              style={{
                width: "100%",
                padding: "13px 14px 13px 26px",
                background: "#111827",
                border: "1px solid #374151",
                borderRadius: 10,
                color: "#fff",
                fontSize: 16,
                fontWeight: 700,
                outline: "none",
              }}
            />
          </div>
        </div>

        <div>
          <label
            style={{
              fontSize: 13,
              color: "#9ca3af",
              display: "block",
              marginBottom: 8,
            }}
          >
            Choose Account
          </label>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}
          >
            {(["DEMO", "LIVE"] as const).map((acc) => (
              <button
                key={acc}
                onClick={() => setAccount(acc)}
                disabled={robotState?.active}
                style={{
                  padding: "13px 0",
                  background: account === acc ? "transparent" : "#111827",
                  border:
                    account === acc ? "2px solid #5b21b6" : "1px solid #374151",
                  borderRadius: 10,
                  color: account === acc ? "#fff" : "#9ca3af",
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: robotState?.active ? "not-allowed" : "pointer",
                }}
              >
                {acc}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 10,
          marginBottom: 24,
        }}
      >
        {[
          {
            label: "Estimated 24h Profit",
            value: `${formatCurrency(estimatedLow)} — ${formatCurrency(estimatedHigh)}`,
            color: "#10b981",
          },
          {
            label: "Profit Interval",
            value: "Every 5 mins",
            color: "#a78bfa",
          },
          {
            label: "Duration",
            value: "24 hrs",
            color: "#f59e0b",
          },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              background: "#111827",
              border: "1px solid #1f2937",
              borderRadius: 12,
              padding: 16,
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: "#6b7280",
                marginBottom: 8,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                fontWeight: 700,
              }}
            >
              {item.label}
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: item.color,
              }}
            >
              {item.value}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginBottom: 24,
        }}
      >
        {[
          { label: "Crypto Exchange", name: "BYBIT", dot: "#10b981" },
          { label: "Forex Broker", name: "XTB", dot: "#10b981" },
        ].map((b) => (
          <div key={b.label}>
            <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 6 }}>
              {b.label}
            </div>
            <div
              style={{
                background: "#111827",
                border: "1px solid #374151",
                borderRadius: 10,
                padding: "12px 14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span style={{ fontWeight: 800, fontSize: 15 }}>{b.name}</span>
              <span
                style={{
                  width: 10,
                  height: 10,
                  background: b.dot,
                  borderRadius: "50%",
                  display: "inline-block",
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* <div style={{ marginBottom: 20 }}>
        <div
          style={{
            fontSize: 13,
            color: "#9ca3af",
            marginBottom: 10,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            fontWeight: 700,
          }}
        >
          Select Strategy
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {strategies.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => !robotState?.active && setSelectedStrategy(s)}
              style={{
                background: "#111827",
                border:
                  selectedStrategy.id === s.id
                    ? "1px solid #5b21b6"
                    : "1px solid #1f2937",
                borderRadius: 12,
                padding: 16,
                textAlign: "left",
                cursor: robotState?.active ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "flex-start",
                gap: 14,
                opacity: robotState?.active ? 0.7 : 1,
              }}
            >
              <span style={{ fontSize: 28, lineHeight: 1 }}>{s.icon}</span>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#fff",
                    marginBottom: 4,
                  }}
                >
                  {s.name}
                </div>
                <div
                  style={{ fontSize: 13, color: "#9ca3af", lineHeight: 1.5 }}
                >
                  {s.desc}
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 16,
                    marginTop: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>
                      Returns
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#10b981",
                      }}
                    >
                      {s.returnRange}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>
                      Min Amount
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>
                      ${s.min}
                    </div>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div> */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginBottom: 24,
        }}
      >
        {[
          {
            label: "Profit Frequency",
            value: selectedStrategy.profitInterval,
          },
          { label: "Capital", value: selectedStrategy.capital },
        ].map((item) => (
          <div key={item.label}>
            <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6 }}>
              {item.label}
            </div>
            <div
              style={{
                background: "#111827",
                border: "1px solid #374151",
                borderRadius: 10,
                padding: "12px 14px",
                fontSize: 14,
                fontWeight: 600,
                color: "#e5e7eb",
              }}
            >
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div
          style={{
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.25)",
            borderRadius: 12,
            padding: 14,
            color: "#fecaca",
            marginBottom: 20,
          }}
        >
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={() => runRobot(isRunning ? "stop" : "start")}
        style={{
          width: "100%",
          padding: "16px",
          background: isRunning ? "#1f2937" : "#5b21b6",
          border: isRunning ? "1px solid #ef4444" : "none",
          borderRadius: 12,
          color: isRunning ? "#ef4444" : "#fff",
          fontWeight: 800,
          fontSize: 16,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          transition: "all 0.2s",
        }}
      >
        {isRunning ? (
          <>
            <Square size={18} fill="#ef4444" /> Stop Robot
          </>
        ) : (
          <>
            <Play size={18} fill="#fff" /> Start Robot
          </>
        )}
      </button>

      {popupMessage && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.55)",
            padding: 24,
          }}
          onClick={() => setPopupMessage(null)}
        >
          <div
            style={{
              maxWidth: 420,
              width: "100%",
              background: "#111827",
              border: "1px solid #374151",
              borderRadius: 18,
              padding: 24,
              color: "#fff",
              boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 18,
              }}
            >
              <div>
                <div style={{ fontSize: 18, fontWeight: 800 }}>
                  Insufficient Balance
                </div>
                <div style={{ color: "#9ca3af", fontSize: 13, marginTop: 4 }}>
                  Please add funds to continue.
                </div>
              </div>
              <button
                onClick={() => setPopupMessage(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#9ca3af",
                  cursor: "pointer",
                  fontSize: 18,
                }}
              >
                ×
              </button>
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 22 }}>
              {popupMessage}
            </div>
            <button
              onClick={() => setPopupMessage(null)}
              style={{
                width: "100%",
                padding: "12px 16px",
                background: "#5b21b6",
                border: "none",
                borderRadius: 12,
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Okay
            </button>
          </div>
        </div>
      )}

      {(robotState || loadingState) && (
        <div
          style={{
            marginTop: 20,
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 14,
          }}
        >
          <div
            style={{
              background: "#111827",
              border: "1px solid #1f2937",
              borderRadius: 14,
              overflow: "hidden",
            }}
          >
            {/* Card header: pair · side, profit, status badge */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                padding: "16px 18px 14px",
              }}
            >
              <div>
                <div
                  style={{ fontSize: 12, color: "#6b7280", marginBottom: 4 }}
                >
                  {chartLabel}
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>
                  {robotState
                    ? formatCurrency(robotState.totalProfit)
                    : "$0.00"}
                </div>
              </div>
              <div
                style={{
                  background: robotState?.active
                    ? "rgba(16,185,129,0.12)"
                    : "rgba(91,33,182,0.12)",
                  borderRadius: 999,
                  padding: "8px 16px",
                  color: robotState?.active ? "#10b981" : "#a78bfa",
                  fontSize: 12,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {robotState?.active && (
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      background: "#10b981",
                      borderRadius: "50%",
                      display: "inline-block",
                      animation: "rt-pulse 1.5s ease-in-out infinite",
                    }}
                  />
                )}
                {robotState?.status?.toUpperCase() || "IDLE"}
              </div>
            </div>

            {/* TradingView chart */}
            <div
              style={{ width: "100%", background: "#0d1117" }}
              className="robot-tv-sizer"
            >
              <TradingViewWidget
                key={robotState?.pair ?? "BTC/USD"}
                symbol={
                  TV_SYMBOL_MAP[robotState?.pair ?? "BTC/USD"] ??
                  "BINANCE:BTCUSDT"
                }
                theme="dark"
                height="100%"
              />
            </div>

            {/* Card footer: target return + ends date + progress bar */}
            <div style={{ padding: "14px 18px 18px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 10,
                }}
              >
                <div style={{ color: "#9ca3af", fontSize: 12 }}>
                  Target return {robotState?.targetReturnPercent.toFixed(1)}% ·{" "}
                  {completedRate}% complete
                </div>
                <div style={{ color: "#9ca3af", fontSize: 12 }}>
                  {robotState
                    ? `Ends ${formatDate(robotState.endsAt)}`
                    : "No active robot"}
                </div>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 6,
                  background: "#0f172a",
                  borderRadius: 999,
                }}
              >
                <div
                  style={{
                    width: `${robotProgress}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, #7c3aed, #10b981)",
                    borderRadius: 999,
                    transition: "width 0.5s ease",
                  }}
                />
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 12,
            }}
          >
            {[
              {
                label: "Active Market",
                value: robotState?.pair || "Waiting",
              },
              {
                label: "Trade Type",
                value: robotState?.side || "Pending",
              },
              {
                label: "Total Profit",
                value: robotState
                  ? formatCurrency(robotState.totalProfit)
                  : "$0.00",
              },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  background: "#111827",
                  border: "1px solid #1f2937",
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <div
                  style={{ fontSize: 12, color: "#6b7280", marginBottom: 8 }}
                >
                  {item.label}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#fff" }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes rt-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.4; transform: scale(0.8); }
        }
        /* Mobile */
        .robot-tv-sizer { height: 380px; }
        /* Tablet */
        @media (min-width: 640px)  { .robot-tv-sizer { height: 460px; } }
        /* Desktop */
        @media (min-width: 1024px) { .robot-tv-sizer { height: 520px; } }
      `}</style>
    </div>
  );
}
