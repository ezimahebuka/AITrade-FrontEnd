"use client";

import { useEffect, useState } from "react";

export default function BrokersPage() {
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/dashboard/brokers");
      if (res.ok) setData(await res.json());
    }
    load();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Connected Brokers</h2>
      {data ? (
        <div style={{ marginTop: 12 }}>
          {data.brokers.map((b: any) => (
            <div
              key={b.id}
              style={{
                padding: 8,
                background: "#0d0a1a",
                borderRadius: 8,
                marginBottom: 8,
              }}
            >
              <div style={{ fontWeight: 700 }}>{b.name}</div>
              <div style={{ color: "#6b7280" }}>Status: {b.status}</div>
            </div>
          ))}
        </div>
      ) : (
        <div>Loading...</div>
      )}
    </div>
  );
}
