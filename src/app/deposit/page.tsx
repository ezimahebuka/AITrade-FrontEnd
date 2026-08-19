"use client";

import QRCode from "qrcode";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Loader2,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import "../withdraw/withdrawal.css";
import "./deposit.css";

type Method = "CRYPTO" | "NGN";
type CryptoSession = {
  sessionId: string;
  asset: "BTC";
  network: "BITCOIN";
  depositAddress: string;
  status: string;
  createdAt: string;
  expiresAt: string;
};

function formatNaira(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(value);
}

export default function DepositPage() {
  const { loading: authLoading } = useAuth();
  const [method, setMethod] = useState<Method>("CRYPTO");
  const [session, setSession] = useState<CryptoSession | null>(null);
  const [minimumCrypto, setMinimumCrypto] = useState(0.0001);
  const [confirmations, setConfirmations] = useState(3);
  const [qrCode, setQrCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [cryptoLoading, setCryptoLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [amount, setAmount] = useState("");
  const [quote, setQuote] = useState<{
    amount: number;
    fee: number;
    netAmount: number;
    minimum: number;
  } | null>(null);
  const [payment, setPayment] = useState<{
    paymentUrl?: string;
    paymentReference: string;
  } | null>(null);
  const [nairaLoading, setNairaLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadCryptoSession = useCallback(async () => {
    setCryptoLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/deposits/crypto/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ asset: "BTC", network: "BITCOIN" }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          data.error || "Unable to load Bitcoin deposit address.",
        );
      setSession(data.session);
      setMinimumCrypto(Number(data.minimumDeposit ?? 0.0001));
      setConfirmations(Number(data.requiredConfirmations ?? 3));
      const dataUrl = await QRCode.toDataURL(
        `bitcoin:${data.session.depositAddress}`,
        { margin: 1, width: 220 },
      );
      setQrCode(dataUrl);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load crypto deposit.",
      );
    } finally {
      setCryptoLoading(false);
    }
  }, []);

  useEffect(() => {
    if (method === "CRYPTO") void loadCryptoSession();
  }, [loadCryptoSession, method]);

  useEffect(() => {
    if (!session || method !== "CRYPTO") return;
    const update = () => {
      const remaining = Math.max(
        0,
        Math.ceil((new Date(session.expiresAt).getTime() - Date.now()) / 1000),
      );
      setSecondsLeft(remaining);
      if (remaining === 0) void loadCryptoSession();
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [loadCryptoSession, method, session]);

  useEffect(() => {
    if (!session?.depositAddress) return;
    QRCode.toDataURL(`bitcoin:${session.depositAddress}`, {
      margin: 1,
      width: 220,
    })
      .then(setQrCode)
      .catch(() => setQrCode(""));
  }, [session]);

  useEffect(() => {
    if (method !== "NGN" || !amount) {
      setQuote(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/deposits/naira/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: Number(amount) }),
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Enter a valid Naira amount.");
        setQuote(data);
        setError(null);
      } catch (requestError) {
        setQuote(null);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to calculate fee.",
        );
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [amount, method]);

  async function copyAddress() {
    if (!session) return;
    await navigator.clipboard.writeText(session.depositAddress);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function createNairaPayment() {
    if (!quote) return;
    setNairaLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch("/api/deposits/naira/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
        },
        body: JSON.stringify({ amount: quote.amount }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Unable to start Naira payment.");
      setPayment(data.payment);
      setSuccess(
        "Payment created. Complete payment with the provider to credit your wallet.",
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to start Naira payment.",
      );
    } finally {
      setNairaLoading(false);
    }
  }

  if (authLoading)
    return <div className="withdraw-loading">Loading deposit details...</div>;

  return (
    <main className="withdraw-page">
      <div className="withdraw-header">
        <div>
          <Link href="/dashboard" className="withdraw-back">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1>Deposit funds</h1>
          <p>Fund your BitEx AI wallet through crypto or Naira.</p>
        </div>
      </div>
      {error && (
        <div className="withdraw-alert error">
          <AlertCircle size={18} /> <span>{error}</span>
          <button
            className="inline-retry"
            onClick={() => method === "CRYPTO" && void loadCryptoSession()}
          >
            <RefreshCw size={15} /> Retry
          </button>
        </div>
      )}
      {success && (
        <div className="withdraw-alert success">
          <CheckCircle2 size={18} /> {success}
        </div>
      )}
      <div className="method-tabs" role="tablist" aria-label="Deposit method">
        <button
          className={method === "CRYPTO" ? "method-tab active" : "method-tab"}
          onClick={() => {
            setMethod("CRYPTO");
            setError(null);
            setSuccess(null);
          }}
        >
          <strong>Crypto</strong>
          <span>Bitcoin deposit</span>
        </button>
        <button
          className={method === "NGN" ? "method-tab active" : "method-tab"}
          onClick={() => {
            setMethod("NGN");
            setError(null);
            setSuccess(null);
          }}
        >
          <strong>Naira</strong>
          <span>Pay in Nigerian Naira</span>
        </button>
      </div>

      {method === "CRYPTO" ? (
        <section className="withdraw-card deposit-card">
          <div className="card-heading">
            <div>
              <h2>Crypto deposit</h2>
              <p>Only send BTC using the Bitcoin network.</p>
            </div>
            <div className="available-copy">
              Required confirmations
              <br />
              <b>{confirmations}</b>
            </div>
          </div>
          {cryptoLoading ? (
            <div className="deposit-skeleton">
              Loading secure deposit address...
            </div>
          ) : session ? (
            <>
              <div className="crypto-controls">
                <div>
                  <span className="deposit-label">Asset</span>
                  <select value="BTC" disabled>
                    <option>BTC · Bitcoin</option>
                  </select>
                </div>
                <div>
                  <span className="deposit-label">Network</span>
                  <select value="BITCOIN" disabled>
                    <option>Bitcoin Network</option>
                  </select>
                </div>
              </div>
              <div className="deposit-address-box">
                <span className="deposit-label">Current deposit address</span>
                <strong>{session.depositAddress}</strong>
                <button className="button secondary" onClick={copyAddress}>
                  <Copy size={16} /> {copied ? "Copied" : "Copy address"}
                </button>
              </div>
              <div className="qr-wrap">
                {qrCode ? (
                  <Image
                    src={qrCode}
                    alt="QR code for Bitcoin deposit address"
                    width={180}
                    height={180}
                    unoptimized
                  />
                ) : (
                  <span>QR unavailable</span>
                )}
                <div>
                  <strong>Refreshes in {secondsLeft}s</strong>
                  <small>
                    Address sessions are server-managed and expire
                    automatically.
                  </small>
                </div>
              </div>
              <div className="fee-row">
                <span>Minimum deposit</span>
                <b>{minimumCrypto} BTC</b>
              </div>
              <div className="deposit-warning">
                <AlertCircle size={17} /> Sending unsupported assets or networks
                may result in permanent loss of funds.
              </div>
            </>
          ) : (
            <div className="empty-state">
              No deposit address is available. Check provider configuration and
              retry.
            </div>
          )}
        </section>
      ) : (
        <section className="withdraw-card deposit-card">
          <div className="card-heading">
            <div>
              <h2>Naira deposit</h2>
              <p>Start a secure payment with the configured provider.</p>
            </div>
            <div className="available-copy">
              Currency
              <br />
              <b>NGN</b>
            </div>
          </div>
          <label className="field">
            Amount <span className="field-hint">NGN</span>
            <input
              type="number"
              min="1000"
              step="1"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="50,000"
            />
          </label>
          {quote && (
            <>
              <div className="fee-row">
                <span>Transaction fee</span>
                <b>{formatNaira(quote.fee)}</b>
              </div>
              <div className="fee-row total">
                <span>Amount to be credited</span>
                <b>{formatNaira(quote.netAmount)}</b>
              </div>
            </>
          )}
          <button
            className="withdraw-submit"
            disabled={!quote || nairaLoading}
            onClick={() => void createNairaPayment()}
          >
            {nairaLoading ? (
              <>
                <Loader2 size={16} className="spin" /> Creating payment...
              </>
            ) : (
              "Continue to payment"
            )}
          </button>
          {payment && (
            <div className="payment-reference">
              <span>Payment reference</span>
              <strong>{payment.paymentReference}</strong>
              {payment.paymentUrl ? (
                <a href={payment.paymentUrl}>Open payment provider</a>
              ) : (
                <small>
                  Complete this payment through the configured provider.
                </small>
              )}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
