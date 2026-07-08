"use client";

import { useEffect, useState } from "react";

export default function IdentityPage() {
  const [identity, setIdentity] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const res = await fetch("/api/dashboard/identity");
      if (res.ok) {
        setIdentity(await res.json());
      }
      setLoading(false);
    }
    load();
  }, []);

  async function verifyIdentity() {
    setSaving(true);
    setMessage(null);

    const res = await fetch("/api/dashboard/identity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({}),
    });

    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Verification failed.");
    } else {
      setIdentity(data);
      setMessage("Identity verified successfully.");
    }
    setSaving(false);
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Identity Verification</h2>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div style={{ marginTop: 12, display: "grid", gap: 12 }}>
          <div>
            <strong>Status:</strong>{" "}
            {identity?.identity?.verified ? "Verified" : "Not verified"}
          </div>
          <div>
            <strong>Level:</strong> {identity?.identity?.level ?? "basic"}
          </div>
          <div>
            <strong>Verified at:</strong>{" "}
            {identity?.identity?.verifiedAt
              ? new Date(identity.identity.verifiedAt).toLocaleString()
              : "Not yet verified"}
          </div>
          {!identity?.identity?.verified && (
            <button
              onClick={verifyIdentity}
              disabled={saving}
              style={{
                padding: "10px 16px",
                background: "#f59e0b",
                border: "none",
                borderRadius: 10,
                color: "#000",
                fontWeight: 700,
                cursor: "pointer",
                width: "fit-content",
              }}
            >
              {saving ? "Verifying…" : "Verify Now"}
            </button>
          )}
          {message && <div style={{ color: "#f59e0b" }}>{message}</div>}
        </div>
      )}
    </div>
  );
}
