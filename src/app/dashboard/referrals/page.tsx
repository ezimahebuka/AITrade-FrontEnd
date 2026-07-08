"use client";

import { useEffect, useState } from "react";

export default function ReferralsPage() {
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/dashboard/referrals");
      if (res.ok) setData(await res.json());
    }
    load();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Referrals</h2>
      {data ? (
        <div style={{ marginTop: 12 }}>
          <div>Referral Code: {data.referrals.referralCode}</div>
          <div>Total Earnings: {data.referrals.totalEarnings}</div>
        </div>
      ) : (
        <div>Loading...</div>
      )}
    </div>
  );
}
