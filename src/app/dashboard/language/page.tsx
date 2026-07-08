"use client";

import { useEffect, useState } from "react";

export default function LanguagePage() {
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/dashboard/language");
      if (res.ok) setData(await res.json());
    }
    load();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Language</h2>
      {data ? (
        <div style={{ marginTop: 12 }}>
          <div>Language: {data.language.name}</div>
        </div>
      ) : (
        <div>Loading...</div>
      )}
    </div>
  );
}
