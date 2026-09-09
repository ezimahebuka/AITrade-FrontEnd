"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  BarChart2,
  Play,
  Bot,
} from "lucide-react";
import { useLivePrices, PriceData } from "@/hooks/useLivePrices";
import TradingViewWidget from "./TradingViewWidget";

interface ChartTabProps {
  onStartTrade?: () => void;
}

// All pairs the robot can trade + their TradingView tickers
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

const ALL_PAIRS = Object.keys(TV_SYMBOL_MAP);

function randomPair(exclude?: string) {
  const pool = exclude ? ALL_PAIRS.filter((p) => p !== exclude) : ALL_PAIRS;
  return pool[Math.floor(Math.random() * pool.length)];
}

// Sparkline SVG
function Sparkline({
  history,
  positive,
}: {
  history: number[];
  positive: boolean;
}) {
  if (history.length < 2) return <div style={{ width: 80, height: 32 }} />;
  const min = Math.min(...history);
  const max = Math.max(...history);
  const range = max - min || 1;
  const w = 80,
    h = 32;
  const pts = history.map((v, i) => ({
    x: (i / (history.length - 1)) * w,
    y: h - ((v - min) / range) * h * 0.8 - h * 0.1,
  }));
  const path = pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const color = positive ? "#10b981" : "#ef4444";
  return (
    <svg width={w} height={h} style={{ overflow: "visible", flexShrink: 0 }}>
      <defs>
        <linearGradient
          id={`sg-${positive ? "pos" : "neg"}`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={path + ` L${w},${h} L0,${h} Z`}
        fill={`url(#sg-${positive ? "pos" : "neg"})`}
      />
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface RobotInfo {
  active: boolean;
  pair: string;
  side: string;
  totalProfit: number;
  status: string;
  nextTickAt?: string | null;
}

export default function ChartTab({ onStartTrade }: ChartTabProps) {
  const { prices, loading } = useLivePrices(15000);
  const [selected, setSelected] = useState<PriceData | null>(null);
  const [history, setHistory] = useState<Record<string, number[]>>({});

  // Robot state
  const [robotInfo, setRobotInfo] = useState<RobotInfo | null>(null); // null = loading
  const [activePair, setActivePair] = useState<string>("BTC/USD"); // the pair shown in chart
  const rotateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Fetch robot state ──────────────────────────────────────────────────────
  const fetchRobot = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard/robot", {
        credentials: "same-origin",
      });
      if (!res.ok) {
        setRobotInfo({
          active: false,
          pair: "",
          side: "",
          totalProfit: 0,
          status: "idle",
        });
        return;
      }
      const data = await res.json();
      const rs = data.robotState;
      if (rs) {
        setRobotInfo({
          active: rs.active === true,
          pair: rs.pair || "BTC/USD",
          side: rs.side || "BUY",
          totalProfit: rs.totalProfit ?? 0,
          status: rs.status || "idle",
          nextTickAt: rs.nextTickAt,
        });
        if (rs.active && rs.pair) setActivePair(rs.pair);
      } else {
        setRobotInfo({
          active: false,
          pair: "",
          side: "",
          totalProfit: 0,
          status: "idle",
        });
      }
    } catch {
      setRobotInfo({
        active: false,
        pair: "",
        side: "",
        totalProfit: 0,
        status: "idle",
      });
    }
  }, []);

  useEffect(() => {
    fetchRobot();
  }, [fetchRobot]);

  // ── 5-min rotation when trade is active ───────────────────────────────────
  useEffect(() => {
    if (rotateTimerRef.current) clearTimeout(rotateTimerRef.current);
    if (!robotInfo?.active) return;

    // Work out how long until next tick, default to 5 min
    let msUntilNext = 5 * 60 * 1000;
    if (robotInfo.nextTickAt) {
      const diff = new Date(robotInfo.nextTickAt).getTime() - Date.now();
      if (diff > 0 && diff < msUntilNext * 2) msUntilNext = diff;
    }

    function scheduleRotation(delay: number) {
      rotateTimerRef.current = setTimeout(async () => {
        // Pick a new random pair different from current
        const next = randomPair(activePair);
        setActivePair(next);
        // Re-poll server so profit/tick data stays fresh
        await fetchRobot();
        // Schedule the next rotation in exactly 5 min
        scheduleRotation(5 * 60 * 1000);
      }, delay);
    }

    scheduleRotation(msUntilNext);
    return () => {
      if (rotateTimerRef.current) clearTimeout(rotateTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [robotInfo?.active, robotInfo?.nextTickAt]);

  // ── Sparkline history ──────────────────────────────────────────────────────
  useEffect(() => {
    prices.forEach((p) => {
      setHistory((prev) => {
        const arr = [...(prev[p.symbol] ?? []), p.price].slice(-30);
        return { ...prev, [p.symbol]: arr };
      });
    });
  }, [prices]);

  // Auto-select first pair for the market list header (not the chart — that follows robot)
  useEffect(() => {
    if (!selected && prices.length > 0) setSelected(prices[0]);
  }, [prices, selected]);

  // When a trade is active, the chart always follows activePair, not user selection
  const chartPair = robotInfo?.active
    ? activePair
    : (selected?.symbol ?? "BTC/USD");
  const tvSymbol = TV_SYMBOL_MAP[chartPair] ?? "BINANCE:BTCUSDT";

  // The price header shows the pair currently in the chart
  const chartPriceData = prices.find((p) => p.symbol === chartPair) ?? null;

  const fmt = (p: PriceData) =>
    p.price >= 100
      ? `$${p.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : p.price.toFixed(4);

  const tradeActive = robotInfo?.active === true;
  const tradeLoading = robotInfo === null;

  return (
    <div style={{ padding: "16px 16px 24px" }}>
      {/* ── Pair selector (disabled when robot active) ── */}
      <div
        style={{
          display: "flex",
          gap: 6,
          overflowX: "auto",
          paddingBottom: 8,
          marginBottom: 16,
          scrollbarWidth: "none",
        }}
      >
        {prices.map((p) => {
          const isActive = chartPair === p.symbol;
          const isRobotPair = tradeActive && activePair === p.symbol;
          return (
            <button
              key={p.symbol}
              onClick={() => {
                if (!tradeActive) setSelected(p);
              }}
              title={tradeActive ? "Robot is controlling the chart" : undefined}
              style={{
                flexShrink: 0,
                padding: "5px 12px",
                background: isActive
                  ? isRobotPair
                    ? "rgba(16,185,129,0.15)"
                    : "#5b21b6"
                  : "#111827",
                border: isActive
                  ? `1px solid ${isRobotPair ? "#10b981" : "#5b21b6"}`
                  : "1px solid #374151",
                borderRadius: 20,
                color: isActive ? "#fff" : "#9ca3af",
                fontSize: 12,
                fontWeight: 600,
                cursor: tradeActive ? "default" : "pointer",
                transition: "all 0.15s",
                opacity: tradeActive && !isActive ? 0.45 : 1,
                position: "relative",
              }}
            >
              {p.symbol}
              {/* Robot dot on active pair */}
              {isRobotPair && (
                <span
                  style={{
                    position: "absolute",
                    top: -3,
                    right: -3,
                    width: 8,
                    height: 8,
                    background: "#10b981",
                    borderRadius: "50%",
                    boxShadow: "0 0 6px #10b981",
                    animation: "pulse 1.5s ease-in-out infinite",
                  }}
                />
              )}
            </button>
          );
        })}
        {loading && (
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              color: "#6b7280",
              fontSize: 12,
              flexShrink: 0,
            }}
          >
            <RefreshCw
              size={12}
              style={{ animation: "spin 1s linear infinite" }}
            />{" "}
            Live
          </span>
        )}
      </div>

      {/* ── Robot active banner ── */}
      {tradeActive && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "rgba(16,185,129,0.08)",
            border: "1px solid rgba(16,185,129,0.2)",
            borderRadius: 12,
            padding: "10px 16px",
            marginBottom: 12,
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Bot size={16} color="#10b981" />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#10b981" }}>
              Robot Trading
            </span>
            <span style={{ fontSize: 13, fontWeight: 800, color: "#f1f5f9" }}>
              {activePair}
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: "2px 8px",
                background:
                  robotInfo.side === "BUY"
                    ? "rgba(16,185,129,0.2)"
                    : "rgba(239,68,68,0.2)",
                color: robotInfo.side === "BUY" ? "#10b981" : "#ef4444",
                borderRadius: 6,
              }}
            >
              {robotInfo.side}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                width: 7,
                height: 7,
                background: "#10b981",
                borderRadius: "50%",
                display: "inline-block",
                animation: "pulse 1.5s ease-in-out infinite",
              }}
            />
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#10b981",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Live
            </span>
          </div>
        </div>
      )}

      {/* ── Price header (follows chart pair) ── */}
      {chartPriceData && (
        <div
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 14,
            padding: "16px 20px",
            marginBottom: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 12,
                  color: "#6b7280",
                  marginBottom: 4,
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                }}
              >
                {chartPriceData.symbol}
                {tradeActive && (
                  <span
                    style={{
                      marginLeft: 8,
                      fontSize: 10,
                      color: "#10b981",
                      fontWeight: 700,
                    }}
                  >
                    · ROBOT ACTIVE
                  </span>
                )}
              </div>
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                }}
              >
                {fmt(chartPriceData)}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  marginTop: 4,
                }}
              >
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 3,
                    color: chartPriceData.positive ? "#10b981" : "#ef4444",
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  {chartPriceData.positive ? (
                    <TrendingUp size={14} />
                  ) : (
                    <TrendingDown size={14} />
                  )}
                  {chartPriceData.positive ? "+" : ""}
                  {chartPriceData.change.toFixed(2)}%
                </span>
                <span style={{ color: "#4b5563", fontSize: 12 }}>24h</span>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "#4b5563", marginBottom: 4 }}>
                24H RANGE
              </div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>
                H:{" "}
                <span style={{ color: "#10b981" }}>
                  {chartPriceData.price >= 100
                    ? `$${chartPriceData.high24h.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : chartPriceData.high24h.toFixed(4)}
                </span>
              </div>
              <div style={{ fontSize: 12, color: "#6b7280" }}>
                L:{" "}
                <span style={{ color: "#ef4444" }}>
                  {chartPriceData.price >= 100
                    ? `$${chartPriceData.low24h.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : chartPriceData.low24h.toFixed(4)}
                </span>
              </div>
              <div style={{ fontSize: 11, color: "#4b5563", marginTop: 4 }}>
                Vol: {chartPriceData.volume}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Chart area ── */}
      {tradeLoading ? (
        <div
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 14,
            height: 260,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <RefreshCw
            size={20}
            color="#374151"
            style={{ animation: "spin 1s linear infinite" }}
          />
        </div>
      ) : tradeActive ? (
        /* Robot is trading — show TradingView for the robot's current pair */
        <div
          style={{
            background: "#0d1117",
            border: "1px solid #1f2937",
            borderRadius: 14,
            overflow: "hidden",
            marginBottom: 16,
          }}
        >
          <div className="tv-chart-sizer">
            <TradingViewWidget
              key={tvSymbol}
              symbol={tvSymbol}
              theme="dark"
              height={600}
            />
          </div>
        </div>
      ) : (
        /* No active trade — blurred preview + prompt */
        <div
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 14,
            marginBottom: 16,
            overflow: "hidden",
            position: "relative",
          }}
        >
          <div
            style={{
              filter: "blur(3px)",
              opacity: 0.25,
              pointerEvents: "none",
            }}
          >
            <div className="tv-chart-sizer">
              <TradingViewWidget
                symbol={TV_SYMBOL_MAP["BTC/USD"]}
                theme="dark"
                height={600}
              />
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(10,10,15,0.75)",
              backdropFilter: "blur(2px)",
              padding: 24,
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                border: "2px solid #5b21b6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
                background: "rgba(91,33,182,0.12)",
              }}
            >
              <BarChart2 size={28} color="#a78bfa" strokeWidth={1.5} />
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 800,
                marginBottom: 8,
                color: "#f1f5f9",
              }}
            >
              No Active Trade
            </div>
            <div
              style={{
                fontSize: 14,
                color: "#6b7280",
                marginBottom: 24,
                maxWidth: 280,
                lineHeight: 1.6,
              }}
            >
              Start a trade to unlock the live chart and track your position in
              real time.
            </div>
            <button
              onClick={onStartTrade}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "13px 28px",
                background: "linear-gradient(135deg, #5b21b6, #7c3aed)",
                border: "none",
                borderRadius: 12,
                color: "#fff",
                fontWeight: 700,
                fontSize: 15,
                cursor: "pointer",
                boxShadow: "0 4px 20px rgba(91,33,182,0.35)",
              }}
            >
              <Play size={16} fill="#fff" /> Start a Trade
            </button>
          </div>
        </div>
      )}

      {/* ── Market overview list ── */}
      <div>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: "#6b7280",
            textTransform: "uppercase",
            letterSpacing: "0.07em",
            marginBottom: 10,
          }}
        >
          Market Overview
        </div>
        {prices.map((p) => {
          const isRobotMarket = tradeActive && p.symbol === activePair;
          return (
            <div
              key={p.symbol}
              onClick={() => {
                if (!tradeActive) setSelected(p);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "11px 0",
                borderBottom: "1px solid #1f2937",
                cursor: tradeActive ? "default" : "pointer",
                background: isRobotMarket
                  ? "rgba(16,185,129,0.04)"
                  : "transparent",
              }}
            >
              <div style={{ minWidth: 80 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 700 }}>
                    {p.symbol}
                  </span>
                  {isRobotMarket && (
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 800,
                        color: "#10b981",
                        background: "rgba(16,185,129,0.15)",
                        padding: "1px 5px",
                        borderRadius: 4,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}
                    >
                      ROBOT
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: "#4b5563" }}>
                  Vol: {p.volume}
                </div>
              </div>
              <Sparkline
                history={history[p.symbol] ?? []}
                positive={p.positive}
              />
              <div style={{ textAlign: "right", minWidth: 90 }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{fmt(p)}</div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: p.positive ? "#10b981" : "#ef4444",
                  }}
                >
                  {p.positive ? "+" : ""}
                  {p.change.toFixed(2)}%
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }

        .tv-chart-sizer { height: 420px; }

        @media (min-width: 640px) {
          .tv-chart-sizer { height: 520px; }
        }

        @media (min-width: 1024px) {
          .tv-chart-sizer {
            height: calc(100vh - 320px);
            min-height: 500px;
          }
        }
      `}</style>
    </div>
  );
}
