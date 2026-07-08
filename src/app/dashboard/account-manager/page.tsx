"use client";

import { useEffect, useState } from "react";

export default function ManagerPage() {
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/dashboard/manager");
      if (res.ok) setData(await res.json());
    }
    load();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Account Manager</h2>
      {data ? (
        <div style={{ marginTop: 12 }}>
          <div>Name: {data.manager.name}</div>
          <div>Channel: {data.manager.channel}</div>
        </div>
      ) : (
        <div>Loading...</div>
      )}
    </div>
  );
}
