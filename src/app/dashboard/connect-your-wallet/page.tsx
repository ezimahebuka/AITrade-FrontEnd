"use client";

import { useEffect, useState } from "react";

export default function WalletsPage() {
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/dashboard/wallets");
      if (res.ok) setData(await res.json());
    }
    load();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Wallet Connections</h2>
      {data ? (
        <div style={{ marginTop: 12 }}>
          {data.wallets.map((w: any) => (
            <div
              key={w.id}
              style={{
                padding: 8,
                background: "#0d0a1a",
                borderRadius: 8,
                marginBottom: 8,
              }}
            >
              <div style={{ fontWeight: 700 }}>{w.name}</div>
              <div style={{ color: "#6b7280" }}>Status: {w.status}</div>
            </div>
          ))}
        </div>
      ) : (
        <div>Loading...</div>
      )}
    </div>
  );
}
