"use client";

import { useEffect, useState } from "react";

export function LiveTime({ compact = false }: { compact?: boolean }) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const lagosTime = now.toLocaleTimeString("en-US", {
        timeZone: "Africa/Lagos",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      setTime(lagosTime);
    };
    update();
    const interval = setInterval(update, 1000 * 30); // update every 30s
    return () => clearInterval(interval);
  }, []);

  if (compact) {
    return (
      <span className="live-time tabular-nums whitespace-nowrap">
        {time ? `${time} WAT` : "WAT"}
      </span>
    );
  }

  return (
    <span className="live-time">
      <span className="live-time-dot" />
      {time} WAT · Lagos, Nigeria
    </span>
  );
}
