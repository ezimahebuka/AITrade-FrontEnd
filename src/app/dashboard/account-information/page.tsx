"use client";

import { useEffect, useState } from "react";

export default function AccountInfoPage() {
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/dashboard/account");
      if (res.ok) setData(await res.json());
    }
    load();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Account Information</h2>
      {data ? (
        <div style={{ marginTop: 12 }}>
          <div>
            Name: {data.account.firstName} {data.account.lastName}
          </div>
          <div>Email: {data.account.email}</div>
          <div>Status: {data.account.status}</div>
        </div>
      ) : (
        <div>Loading...</div>
      )}
    </div>
  );
}
