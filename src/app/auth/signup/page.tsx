"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  CheckCircle,
  Gift,
} from "lucide-react";
import { signupUser } from "@/services/auth";

const benefits = [
  "$10,000 demo account — no real money needed",
  "3 algorithmic strategies included",
  "Real-time market data & analytics",
  "Cancel or upgrade anytime",
];

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    referralCode: "",
    agreed: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (field: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const passwordStrength = (pw: string) => {
    if (pw.length === 0) return { score: 0, label: "", color: "" };
    if (pw.length < 6) return { score: 1, label: "Weak", color: "#ef4444" };
    if (pw.length < 10) return { score: 2, label: "Fair", color: "#f59e0b" };
    if (/[A-Z]/.test(pw) && /[0-9]/.test(pw) && /[^a-zA-Z0-9]/.test(pw))
      return { score: 4, label: "Strong", color: "#10b981" };
    return { score: 3, label: "Good", color: "#a78bfa" };
  };

  const strength = passwordStrength(form.password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      await signupUser({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
        referralCode: form.referralCode,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create account.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0f",
        display: "flex",
        alignItems: "stretch",
      }}
    >
      {/* Left panel — benefits */}
      <div
        style={{
          flex: "0 0 420px",
          background: "linear-gradient(160deg, #0d0a1a 0%, #160a2e 100%)",
          borderRight: "1px solid #1f2937",
          padding: "60px 40px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
        className="hidden-mobile"
      >
        <Link
          href="/"
          style={{
            textDecoration: "none",
            display: "inline-block",
            marginBottom: 48,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                background: "#fff",
                // background: "linear-gradient(135deg, #5b21b6, #8b5cf6)",
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 14,
                color: "#fff",
              }}
            >
              <img src="/logo.png" alt="BitEx AI Logo" width={50} height={50} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 20, color: "#fff" }}>
              BitEx AI
            </span>
          </div>
        </Link>

        <h2
          style={{
            fontSize: 30,
            fontWeight: 800,
            marginBottom: 12,
            lineHeight: 1.2,
            color: "#fff",
          }}
        >
          Start trading algorithmically in minutes
        </h2>
        <p
          style={{
            color: "#6b7280",
            fontSize: 15,
            marginBottom: 40,
            lineHeight: 1.6,
          }}
        >
          Join thousands of traders automating their strategies across crypto
          and forex.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {benefits.map((b) => (
            <div
              key={b}
              style={{ display: "flex", alignItems: "flex-start", gap: 12 }}
            >
              <CheckCircle
                size={18}
                color="#10b981"
                style={{ flexShrink: 0, marginTop: 2 }}
              />
              <span style={{ color: "#d1d5db", fontSize: 15, lineHeight: 1.5 }}>
                {b}
              </span>
            </div>
          ))}
        </div>

        {/* Mini stat cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            marginTop: 48,
          }}
        >
          {[
            { label: "Active Users", value: "48K+" },
            { label: "Avg Return", value: "18.7%" },
            { label: "Uptime", value: "99.97%" },
            { label: "Volume", value: "$2.4B+" },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                background: "rgba(17,24,39,0.6)",
                border: "1px solid #1f2937",
                borderRadius: 10,
                padding: "16px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 800, color: "#a78bfa" }}>
                {s.value}
              </div>
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — form */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 24px",
          overflowY: "auto",
        }}
      >
        <div style={{ width: "100%", maxWidth: 460 }}>
          {/* Mobile logo */}
          <div
            style={{ textAlign: "center", marginBottom: 32 }}
            className="show-mobile"
          >
            <Link href="/" style={{ textDecoration: "none" }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    background: "#fff",
                    // background: "linear-gradient(135deg, #5b21b6, #8b5cf6)",
                    borderRadius: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: 14,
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
                <span style={{ fontWeight: 700, fontSize: 20, color: "#fff" }}>
                  BitEx AI
                </span>
              </div>
            </Link>
          </div>

          <h2
            style={{
              fontSize: 26,
              fontWeight: 800,
              marginBottom: 6,
              color: "#fff",
            }}
          >
            Create your account
          </h2>
          <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 28 }}>
            Already have an account?{" "}
            <Link
              href="/auth/login"
              style={{
                color: "#a78bfa",
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              Sign in
            </Link>
          </p>

          <form onSubmit={handleSubmit}>
            {error ? (
              <div
                style={{
                  background: "rgba(239,68,68,0.08)",
                  border: "1px solid rgba(239,68,68,0.25)",
                  borderRadius: 10,
                  padding: "10px 14px",
                  color: "#fecaca",
                  fontSize: 13,
                  marginBottom: 16,
                }}
              >
                {error}
              </div>
            ) : null}
            {/* Name row */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
                marginBottom: 16,
              }}
            >
              {(
                [
                  {
                    field: "firstName",
                    label: "First Name",
                    placeholder: "John",
                  },
                  {
                    field: "lastName",
                    label: "Last Name",
                    placeholder: "Smith",
                  },
                ] as const
              ).map(({ field, label, placeholder }) => (
                <div key={field}>
                  <label
                    style={{
                      display: "block",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#d1d5db",
                      marginBottom: 6,
                    }}
                  >
                    {label}
                  </label>
                  <div style={{ position: "relative" }}>
                    <User
                      size={15}
                      style={{
                        position: "absolute",
                        left: 12,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#4b5563",
                      }}
                    />
                    <input
                      type="text"
                      value={form[field]}
                      onChange={(e) => update(field, e.target.value)}
                      placeholder={placeholder}
                      required
                      style={{
                        width: "100%",
                        padding: "11px 12px 11px 34px",
                        background: "#0d0a1a",
                        border: "1px solid #374151",
                        borderRadius: 8,
                        color: "#fff",
                        fontSize: 14,
                        outline: "none",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Email */}
            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#d1d5db",
                  marginBottom: 6,
                }}
              >
                Email Address
              </label>
              <div style={{ position: "relative" }}>
                <Mail
                  size={15}
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#4b5563",
                  }}
                />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="you@example.com"
                  required
                  style={{
                    width: "100%",
                    padding: "11px 12px 11px 34px",
                    background: "#0d0a1a",
                    border: "1px solid #374151",
                    borderRadius: 8,
                    color: "#fff",
                    fontSize: 14,
                    outline: "none",
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: 8 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#d1d5db",
                  marginBottom: 6,
                }}
              >
                Password
              </label>
              <div style={{ position: "relative" }}>
                <Lock
                  size={15}
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#4b5563",
                  }}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  placeholder="Create a strong password"
                  required
                  style={{
                    width: "100%",
                    padding: "11px 40px 11px 34px",
                    background: "#0d0a1a",
                    border: "1px solid #374151",
                    borderRadius: 8,
                    color: "#fff",
                    fontSize: 14,
                    outline: "none",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#4b5563",
                    padding: 0,
                  }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              {/* Strength meter */}
              {form.password.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <div
                    style={{
                      display: "flex",
                      gap: 4,
                      marginBottom: 4,
                    }}
                  >
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        style={{
                          flex: 1,
                          height: 3,
                          borderRadius: 2,
                          background:
                            level <= strength.score
                              ? strength.color
                              : "#1f2937",
                          transition: "background 0.2s",
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: 11, color: strength.color }}>
                    {strength.label} password
                  </span>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#d1d5db",
                  marginBottom: 6,
                }}
              >
                Confirm Password
              </label>
              <div style={{ position: "relative" }}>
                <Lock
                  size={15}
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#4b5563",
                  }}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={(e) => update("confirmPassword", e.target.value)}
                  placeholder="Re-enter your password"
                  required
                  style={{
                    width: "100%",
                    padding: "11px 40px 11px 34px",
                    background: "#0d0a1a",
                    border: "1px solid #374151",
                    borderRadius: 8,
                    color: "#fff",
                    fontSize: 14,
                    outline: "none",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#4b5563",
                    padding: 0,
                  }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Referral Code */}
            <div style={{ marginTop: 16, marginBottom: 8 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#d1d5db",
                  marginBottom: 6,
                }}
              >
                Referral Code{" "}
                {/* <span style={{ color: "#4b5563", fontWeight: 400 }}>
                  (optional)
                </span> */}
              </label>
              <div style={{ position: "relative" }}>
                <Gift
                  size={15}
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#4b5563",
                  }}
                />
                <input
                  type="text"
                  value={form.referralCode}
                  onChange={(e) =>
                    update("referralCode", e.target.value.toUpperCase())
                  }
                  placeholder="e.g. QE-ABC123"
                  maxLength={16}
                  style={{
                    width: "100%",
                    padding: "11px 12px 11px 34px",
                    background: "#0d0a1a",
                    border: form.referralCode
                      ? "1px solid rgba(91,33,182,0.6)"
                      : "1px solid #374151",
                    borderRadius: 8,
                    color: "#fff",
                    fontSize: 14,
                    outline: "none",
                    letterSpacing: "0.06em",
                    boxSizing: "border-box",
                  }}
                />
                {form.referralCode && (
                  <div
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#10b981",
                      background: "rgba(16,185,129,0.1)",
                      border: "1px solid rgba(16,185,129,0.2)",
                      padding: "2px 7px",
                      borderRadius: 4,
                    }}
                  >
                    ✓ Applied
                  </div>
                )}
              </div>
            </div>

            {/* Terms */}
            <div style={{ marginBottom: 24, marginTop: 16 }}>
              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={form.agreed}
                  onChange={(e) => update("agreed", e.target.checked)}
                  required
                  style={{ marginTop: 3, accentColor: "#5b21b6" }}
                />
                <span
                  style={{ color: "#6b7280", fontSize: 13, lineHeight: 1.5 }}
                >
                  I agree to the{" "}
                  <a
                    href="#"
                    style={{ color: "#a78bfa", textDecoration: "none" }}
                  >
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a
                    href="#"
                    style={{ color: "#a78bfa", textDecoration: "none" }}
                  >
                    Privacy Policy
                  </a>
                  . I understand trading involves financial risk.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || !form.agreed}
              style={{
                width: "100%",
                padding: "14px",
                background: loading || !form.agreed ? "#2e1065" : "#5b21b6",
                color: loading || !form.agreed ? "#4b5563" : "#fff",
                border: "none",
                borderRadius: 10,
                fontSize: 15,
                fontWeight: 700,
                cursor: loading || !form.agreed ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "all 0.2s",
              }}
            >
              {loading ? (
                <>
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      border: "2px solid rgba(255,255,255,0.3)",
                      borderTop: "2px solid #fff",
                      borderRadius: "50%",
                      animation: "spin 0.8s linear infinite",
                    }}
                  />
                  Creating account...
                </>
              ) : (
                <>
                  Create Free Account <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        input:focus {
          border-color: #5b21b6 !important;
          box-shadow: 0 0 0 3px rgba(91,33,182,0.1);
        }
        @media (max-width: 768px) {
          .hidden-mobile { display: none !important; }
        }
      `}</style>
    </div>
  );
}
