"use client";

import { useState, useEffect, useRef } from "react";
import { TrendingUp, TrendingDown, Zap, RefreshCw } from "lucide-react";
import { useLivePrices, PriceData } from "@/hooks/useLivePrices";

interface ChartTabProps {
  onStartTrade?: () => void;
}

// Sparkline using last N price snapshots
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
  const fill = path + ` L${w},${h} L0,${h} Z`;
  const color = positive ? "#10b981" : "#ef4444";
  return (
    <svg width={w} height={h} style={{ overflow: "visible", flexShrink: 0 }}>
      <defs>
        <linearGradient id={`sg-${positive}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={fill} fill={`url(#sg-${positive})`} />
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

function LiveChart({
  symbol,
  positive,
}: {
  symbol: string;
  positive: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<number[]>([]);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width,
      h = canvas.height;
    // seed with 60 points
    if (pointsRef.current.length === 0) {
      let v = h / 2;
      for (let i = 0; i < 60; i++) {
        v = Math.max(10, Math.min(h - 10, v + (Math.random() - 0.48) * 8));
        pointsRef.current.push(v);
      }
    }

    const color = positive ? "#10b981" : "#ef4444";

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      // Grid lines
      ctx!.strokeStyle = "rgba(255,255,255,0.04)";
      ctx!.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        ctx!.beginPath();
        ctx!.moveTo(0, (h / 4) * i);
        ctx!.lineTo(w, (h / 4) * i);
        ctx!.stroke();
      }

      const pts = pointsRef.current;
      const step = w / (pts.length - 1);

      // Fill
      const grad = ctx!.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, color + "33");
      grad.addColorStop(1, color + "00");
      ctx!.beginPath();
      pts.forEach((y, i) => {
        i === 0 ? ctx!.moveTo(0, y) : ctx!.lineTo(i * step, y);
      });
      ctx!.lineTo(w, h);
      ctx!.lineTo(0, h);
      ctx!.closePath();
      ctx!.fillStyle = grad;
      ctx!.fill();

      // Line
      ctx!.beginPath();
      pts.forEach((y, i) => {
        i === 0 ? ctx!.moveTo(0, y) : ctx!.lineTo(i * step, y);
      });
      ctx!.strokeStyle = color;
      ctx!.lineWidth = 2;
      ctx!.lineJoin = "round";
      ctx!.stroke();

      // Animate new point
      const last = pts[pts.length - 1];
      const next = Math.max(
        10,
        Math.min(h - 10, last + (Math.random() - 0.48) * 6),
      );
      pts.push(next);
      if (pts.length > 80) pts.shift();

      animRef.current = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [symbol, positive]);

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={180}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}

export default function ChartTab({ onStartTrade }: ChartTabProps) {
  const { prices, loading } = useLivePrices(15000);
  const [selected, setSelected] = useState<PriceData | null>(null);
  const [history, setHistory] = useState<Record<string, number[]>>({});

  // Keep sparkline history per symbol
  useEffect(() => {
    prices.forEach((p) => {
      setHistory((prev) => {
        const arr = [...(prev[p.symbol] ?? []), p.price].slice(-30);
        return { ...prev, [p.symbol]: arr };
      });
    });
  }, [prices]);

  // Auto-select first
  useEffect(() => {
    if (!selected && prices.length > 0) setSelected(prices[0]);
  }, [prices, selected]);

  const current = selected
    ? (prices.find((p) => p.symbol === selected.symbol) ?? selected)
    : null;

  const fmt = (p: PriceData) =>
    p.price >= 100
      ? `$${p.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : p.price.toFixed(4);

  return (
    <div style={{ padding: "16px 16px 24px" }}>
      {/* Pair tabs */}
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
        {prices.map((p) => (
          <button
            key={p.symbol}
            onClick={() => setSelected(p)}
            style={{
              flexShrink: 0,
              padding: "6px 14px",
              background: current?.symbol === p.symbol ? "#5b21b6" : "#111827",
              border:
                current?.symbol === p.symbol
                  ? "1px solid #5b21b6"
                  : "1px solid #374151",
              borderRadius: 20,
              color: current?.symbol === p.symbol ? "#fff" : "#9ca3af",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            {p.symbol}
          </button>
        ))}
        {loading && (
          <div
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
          </div>
        )}
      </div>

      {current && (
        <>
          {/* Price header */}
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
                  {current.symbol}
                </div>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {fmt(current)}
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
                      color: current.positive ? "#10b981" : "#ef4444",
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    {current.positive ? (
                      <TrendingUp size={14} />
                    ) : (
                      <TrendingDown size={14} />
                    )}
                    {current.positive ? "+" : ""}
                    {current.change.toFixed(2)}%
                  </span>
                  <span style={{ color: "#4b5563", fontSize: 12 }}>24h</span>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{ fontSize: 11, color: "#4b5563", marginBottom: 4 }}
                >
                  24H RANGE
                </div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>
                  H:{" "}
                  <span style={{ color: "#10b981" }}>
                    {current.price >= 100
                      ? `$${current.high24h.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                      : current.high24h.toFixed(4)}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>
                  L:{" "}
                  <span style={{ color: "#ef4444" }}>
                    {current.price >= 100
                      ? `$${current.low24h.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                      : current.low24h.toFixed(4)}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: "#4b5563", marginTop: 4 }}>
                  Vol: {current.volume}
                </div>
              </div>
            </div>
          </div>

          {/* Live chart */}
          <div
            style={{
              background: "#111827",
              border: "1px solid #1f2937",
              borderRadius: 14,
              padding: 12,
              marginBottom: 12,
              height: 200,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <LiveChart symbol={current.symbol} positive={current.positive} />
            <div
              style={{
                position: "absolute",
                top: 10,
                right: 12,
                fontSize: 11,
                color: "#4b5563",
                display: "flex",
                alignItems: "center",
                gap: 4,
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
              LIVE
            </div>
          </div>

          {/* No active trades */}
          <div
            style={{
              background: "#111827",
              border: "1px solid #1f2937",
              borderRadius: 14,
              padding: "24px",
              textAlign: "center",
              marginBottom: 16,
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                border: "2px solid #5b21b6",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 12px",
                color: "#a78bfa",
              }}
            >
              <Zap size={22} strokeWidth={1.5} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
              No Active Trades
            </div>
            <div style={{ color: "#6b7280", fontSize: 13, marginBottom: 16 }}>
              Start a trade and watch it on the live chart.
            </div>
            <button
              onClick={onStartTrade}
              style={{
                width: "100%",
                padding: "12px",
                background: "#5b21b6",
                border: "none",
                borderRadius: 10,
                color: "#fff",
                fontWeight: 700,
                fontSize: 14,
                cursor: onStartTrade ? "pointer" : "not-allowed",
              }}
              disabled={!onStartTrade}
            >
              Start Trade
            </button>
          </div>
        </>
      )}

      {/* Market list */}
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
        {prices.map((p) => (
          <div
            key={p.symbol}
            onClick={() => setSelected(p)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "11px 0",
              borderBottom: "1px solid #1f2937",
              cursor: "pointer",
            }}
          >
            <div style={{ minWidth: 80 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{p.symbol}</div>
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
        ))}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
