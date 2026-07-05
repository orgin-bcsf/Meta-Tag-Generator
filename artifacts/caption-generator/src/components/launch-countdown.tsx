import { useEffect, useState } from "react";

function timeLeft(endsAt: string): number {
  return Math.max(0, new Date(endsAt).getTime() - Date.now());
}

interface LaunchCountdownProps {
  endsAt: string;
  className?: string;
}

// Live countdown to the launch-offer deadline. Ticks every second and renders
// day/hour/minute/second segments.
export function LaunchCountdown({ endsAt, className }: LaunchCountdownProps) {
  const [left, setLeft] = useState(() => timeLeft(endsAt));

  useEffect(() => {
    const id = setInterval(() => setLeft(timeLeft(endsAt)), 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  const days = Math.floor(left / 86_400_000);
  const hours = Math.floor((left % 86_400_000) / 3_600_000);
  const minutes = Math.floor((left % 3_600_000) / 60_000);
  const seconds = Math.floor((left % 60_000) / 1000);

  const segments: { label: string; value: number }[] = [
    { label: "days", value: days },
    { label: "hrs", value: hours },
    { label: "min", value: minutes },
    { label: "sec", value: seconds },
  ];

  return (
    <div className={`flex items-center gap-2 ${className ?? ""}`}>
      {segments.map((s, i) => (
        <div key={s.label} className="flex items-center gap-2">
          <div className="flex flex-col items-center">
            <span className="tabular-nums font-extrabold text-lg leading-none min-w-[2ch] text-center">
              {String(s.value).padStart(2, "0")}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              {s.label}
            </span>
          </div>
          {i < segments.length - 1 && <span className="font-extrabold text-muted-foreground/50">:</span>}
        </div>
      ))}
    </div>
  );
}
