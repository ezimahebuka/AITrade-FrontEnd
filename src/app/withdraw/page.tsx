"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import "./withdrawal.css";

type Method = "BTC" | "NGN";
type BankAccount = {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  verified: boolean;
};

const rules = {
  BTC: { minimum: 0.0005, fee: 0.0001, currency: "BTC" },
  NGN: { minimum: 1000, fee: 100, currency: "NGN" },
} as const;

const banks = [
  ["044", "Access Bank"],
  ["058", "GTBank"],
  ["033", "United Bank for Africa"],
  ["011", "First Bank"],
  ["057", "Zenith Bank"],
  ["999", "OPay"],
];

function formatAmount(value: number, method: Method) {
  return method === "BTC"
    ? `${value.toFixed(8)} BTC`
    : new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
      }).format(value);
}

export default function WithdrawPage() {
  const { loading: authLoading } = useAuth();
  const [method, setMethod] = useState<Method>("BTC");
  const [balances, setBalances] = useState({ btc: 0, ngn: 0 });
  const [bankAccount, setBankAccount] = useState<BankAccount | null>(null);
  const [address, setAddress] = useState("");
  const [bankCode, setBankCode] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [amount, setAmount] = useState("");
  const [pageLoading, setPageLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    fetch("/api/dashboard/withdraw")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Unable to load withdrawal details.");
        setBalances(data.balances || { btc: 0, ngn: 0 });
        if (data.bankAccount?.verified) {
          setBankAccount(data.bankAccount);
          setBankCode(data.bankAccount.bankCode);
          setBankName(data.bankAccount.bankName);
          setAccountNumber(data.bankAccount.accountNumber);
          setAccountName(data.bankAccount.accountName);
        }
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setPageLoading(false));
  }, []);

  const balance =
    method === "BTC" ? Number(balances.btc) : Number(balances.ngn);
  const numericAmount = Number(amount);
  const fee = rules[method].fee;
  const totalDeducted = numericAmount + fee;
  const available = formatAmount(balance, method);

  function validate() {
    if (!Number.isFinite(numericAmount) || numericAmount <= 0)
      return "Enter a valid amount.";
    if (numericAmount < rules[method].minimum)
      return `Minimum withdrawal is ${formatAmount(rules[method].minimum, method)}.`;
    if (totalDeducted > balance)
      return "The amount plus fee exceeds your available balance.";
    if (
      method === "BTC" &&
      !/^(bc1|[13])[a-zA-HJ-NP-Z0-9]{20,90}$/.test(address.trim())
    )
      return "Enter a valid Bitcoin wallet address.";
    if (method === "NGN" && !bankCode) return "Select a bank.";
    if (method === "NGN" && !/^\d{10}$/.test(accountNumber))
      return "Enter a valid 10-digit account number.";
    if (method === "NGN" && !accountName.trim())
      return "Enter the account name.";
    return null;
  }

  function changeMethod(nextMethod: Method) {
    setMethod(nextMethod);
    setAmount("");
    setError(null);
    setSuccess(false);
  }

  async function submitWithdrawal() {
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/dashboard/withdraw", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
        },
        body: JSON.stringify({
          method,
          amount: numericAmount,
          address,
          bankCode,
          bankName,
          accountNumber,
          accountName,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Unable to process withdrawal.");
      setConfirming(false);
      setSuccess(true);
      setBalances((current) => ({
        ...current,
        [method === "BTC" ? "btc" : "ngn"]: balance - totalDeducted,
      }));
      setAmount("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to process withdrawal.",
      );
      setConfirming(false);
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || pageLoading)
    return (
      <div className="withdraw-loading">Loading withdrawal details...</div>
    );

  return (
    <main className="withdraw-page">
      <div className="withdraw-header">
        <div>
          <Link href="/dashboard" className="withdraw-back">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1>Withdraw funds</h1>
          <p>
            Choose where you want your funds sent. Requests are reviewed before
            settlement.
          </p>
        </div>
        <div className="balance-badge">
          <Wallet size={17} />
          <span>Available {available}</span>
        </div>
      </div>

      {error && (
        <div className="withdraw-alert error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}
      {success && (
        <div className="withdraw-alert success">
          <CheckCircle2 size={18} />
          Withdrawal request submitted and marked pending.
        </div>
      )}

      <div
        className="method-tabs"
        role="tablist"
        aria-label="Withdrawal method"
      >
        {(["BTC", "NGN"] as Method[]).map((item) => (
          <button
            key={item}
            className={method === item ? "method-tab active" : "method-tab"}
            onClick={() => changeMethod(item)}
            role="tab"
            aria-selected={method === item}
          >
            <strong>{item === "BTC" ? "Bitcoin" : "Naira"}</strong>
            <span>{item === "BTC" ? "BTC wallet" : "Nigerian bank"}</span>
          </button>
        ))}
      </div>

      <section className="withdraw-card">
        <div className="card-heading">
          <div>
            <h2>{method === "BTC" ? "BTC withdrawal" : "Naira withdrawal"}</h2>
            <p>
              {method === "BTC"
                ? "Send Bitcoin to an external wallet."
                : "Withdraw directly to a verified Nigerian bank account."}
            </p>
          </div>
          <div className="available-copy">
            Available
            <br />
            <b>{available}</b>
          </div>
        </div>

        {method === "BTC" ? (
          <label className="field">
            BTC wallet address
            <input
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="bc1..."
              autoComplete="off"
            />
          </label>
        ) : (
          <>
            {bankAccount ? (
              <div className="saved-bank">
                <div>
                  <span>Verified bank account</span>
                  <strong>{bankAccount.bankName}</strong>
                  <small>
                    {bankAccount.accountNumber} · {bankAccount.accountName}
                  </small>
                </div>
                <CheckCircle2 size={20} />
              </div>
            ) : (
              <>
                <label className="field">
                  Bank
                  <select
                    value={bankCode}
                    onChange={(event) => {
                      setBankCode(event.target.value);
                      setBankName(
                        event.target.options[event.target.selectedIndex].text,
                      );
                    }}
                  >
                    <option value="">Select your bank</option>
                    {banks.map(([code, name]) => (
                      <option key={code} value={code}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="form-grid">
                  <label className="field">
                    Account number
                    <input
                      value={accountNumber}
                      onChange={(event) =>
                        setAccountNumber(
                          event.target.value.replace(/\D/g, "").slice(0, 10),
                        )
                      }
                      inputMode="numeric"
                      placeholder="10 digits"
                    />
                  </label>
                  <label className="field">
                    Account name
                    <input
                      value={accountName}
                      onChange={(event) => setAccountName(event.target.value)}
                      placeholder="Name on bank account"
                    />
                  </label>
                </div>
              </>
            )}
          </>
        )}

        <label className="field">
          Amount <span className="field-hint">{method}</span>
          <input
            type="number"
            min={rules[method].minimum}
            step={method === "BTC" ? "0.00000001" : "1"}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder={method === "BTC" ? "0.00000000" : "0.00"}
          />
        </label>
        <div className="fee-row">
          <span>Network / transaction fee</span>
          <b>{formatAmount(fee, method)}</b>
        </div>
        <div className="fee-row total">
          <span>Estimated amount received</span>
          <b>
            {Number.isFinite(numericAmount) && numericAmount > 0
              ? formatAmount(numericAmount, method)
              : formatAmount(0, method)}
          </b>
        </div>
        <button
          className="withdraw-submit"
          disabled={submitting || balance <= 0}
          onClick={() => {
            const validationError = validate();
            if (validationError) {
              setError(validationError);
              return;
            }
            setError(null);
            setConfirming(true);
          }}
        >
          Review withdrawal
        </button>
        {balance <= 0 && (
          <p className="empty-state">
            There is no available {method} balance to withdraw.
          </p>
        )}
      </section>

      {confirming && (
        <div className="modal-backdrop" role="presentation">
          <div
            className="confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <h2 id="confirm-title">Confirm withdrawal</h2>
            <p>Review the details before submitting this request.</p>
            <dl>
              <dt>Method</dt>
              <dd>{method === "BTC" ? "Bitcoin" : "Naira"}</dd>
              {method === "BTC" ? (
                <>
                  <dt>Wallet address</dt>
                  <dd className="break-value">{address}</dd>
                </>
              ) : (
                <>
                  <dt>Bank</dt>
                  <dd>{bankName}</dd>
                  <dt>Account</dt>
                  <dd>
                    {accountNumber} · {accountName}
                  </dd>
                </>
              )}
              <dt>Withdrawal amount</dt>
              <dd>{formatAmount(numericAmount, method)}</dd>
              <dt>Fee</dt>
              <dd>{formatAmount(fee, method)}</dd>
              <dt>Total deducted</dt>
              <dd>{formatAmount(totalDeducted, method)}</dd>
              <dt>Amount received</dt>
              <dd>{formatAmount(numericAmount, method)}</dd>
            </dl>
            <div className="modal-actions">
              <button
                className="button secondary"
                disabled={submitting}
                onClick={() => setConfirming(false)}
              >
                Cancel
              </button>
              <button
                className="button primary"
                disabled={submitting}
                onClick={submitWithdrawal}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="spin" /> Processing...
                  </>
                ) : (
                  "Confirm withdrawal"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
