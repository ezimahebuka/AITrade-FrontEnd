"use client";

import { useEffect, useState } from "react";

export default function WithdrawalLimitsPage() {
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/dashboard/withdrawal-limits");
      if (res.ok) setData(await res.json());
    }
    load();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Withdrawal Limits</h2>
      {data ? (
        <div style={{ marginTop: 12 }}>
          <div>Daily Limit: ${data.limits.daily}</div>
          <div>Monthly Limit: ${data.limits.monthly}</div>
        </div>
      ) : (
        <div>Loading...</div>
      )}
    </div>
  );
}
