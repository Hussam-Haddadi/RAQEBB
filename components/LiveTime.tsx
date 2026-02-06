"use client";

import { useEffect, useState } from "react";

export function LiveTime() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="live-ts">
      {t.toLocaleTimeString("en-GB", { hour12: false })}
    </span>
  );
}
