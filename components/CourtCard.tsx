"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

export type Court = {
  id: string;
  name: string;
  status: string;
  schoolId: string;
};

const statusConfig = {
  free: {
    label: "Free",
    surface: "from-emerald-700/90 via-emerald-600/85 to-emerald-800/95",
    line: "stroke-white/55",
    badge: "bg-white/95 text-emerald-800",
    ring: "ring-emerald-400/30",
    pulse: "bg-emerald-300",
  },
  occupied: {
    label: "Occupied",
    surface: "from-rose-800/90 via-red-700/85 to-rose-900/95",
    line: "stroke-white/45",
    badge: "bg-white/95 text-red-800",
    ring: "ring-red-400/35",
    pulse: "bg-red-300",
  },
  reserved: {
    label: "Reserved",
    surface: "from-amber-700/90 via-amber-600/85 to-amber-800/95",
    line: "stroke-white/50",
    badge: "bg-white/95 text-amber-900",
    ring: "ring-amber-400/35",
    pulse: "bg-amber-300",
  },
} as const;

function getStatusConfig(status: string) {
  if (status in statusConfig) {
    return statusConfig[status as keyof typeof statusConfig];
  }
  return statusConfig.free;
}

function courtDisplayNumber(name: string): string | null {
  const match = name.match(/(\d+)\s*$/);
  return match ? match[1] : null;
}

function CourtMarkings({ lineClass }: { lineClass: string }) {
  return (
    <svg
      viewBox="0 0 100 140"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <rect
        x="8"
        y="8"
        width="84"
        height="124"
        rx="2"
        fill="none"
        className={lineClass}
        strokeWidth="1.5"
      />
      <line
        x1="50"
        y1="8"
        x2="50"
        y2="132"
        className={lineClass}
        strokeWidth="1"
      />
      <line
        x1="8"
        y1="70"
        x2="92"
        y2="70"
        className={lineClass}
        strokeWidth="1"
      />
      <circle
        cx="50"
        cy="70"
        r="12"
        fill="none"
        className={lineClass}
        strokeWidth="1"
      />
      <line
        x1="8"
        y1="38"
        x2="92"
        y2="38"
        className={lineClass}
        strokeWidth="0.75"
        strokeDasharray="3 2"
      />
      <line
        x1="8"
        y1="102"
        x2="92"
        y2="102"
        className={lineClass}
        strokeWidth="0.75"
        strokeDasharray="3 2"
      />
    </svg>
  );
}

export function CourtCard({
  court,
  schoolSlug,
}: {
  court: Court;
  schoolSlug: string;
}) {
  const config = getStatusConfig(court.status);
  const courtNumber = courtDisplayNumber(court.name);
  const isFree = court.status === "free";

  return (
    <Link
      href={`/${schoolSlug}/court/${court.id}/checkin`}
      aria-label={`${court.name}, ${config.label}. Tap to check in.`}
      className={cn(
        "group relative block aspect-[5/7] min-h-[160px] overflow-hidden rounded-2xl",
        "ring-1 ring-inset transition-all duration-200",
        config.ring,
        "hover:-translate-y-1 hover:shadow-xl hover:shadow-neutral-900/15",
        "active:scale-[0.98] focus-visible:outline focus-visible:outline-2",
        "focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br",
          config.surface
        )}
      />

      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 12px)",
        }}
        aria-hidden
      />

      <CourtMarkings lineClass={config.line} />

      {courtNumber && (
        <span
          className="pointer-events-none absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 select-none font-bold tabular-nums text-white/20 text-7xl sm:text-8xl"
          aria-hidden
        >
          {courtNumber}
        </span>
      )}

      {isFree && (
        <span
          className={cn(
            "absolute right-3 top-3 h-2.5 w-2.5 rounded-full",
            config.pulse,
            "animate-pulse shadow-[0_0_12px_rgba(255,255,255,0.6)]"
          )}
          aria-hidden
        />
      )}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/50 to-transparent px-3 pb-3 pt-10 sm:px-4 sm:pb-4">
        <h3 className="truncate text-base font-semibold tracking-tight text-white sm:text-lg">
          {court.name}
        </h3>
        <div className="mt-2 flex min-h-[44px] items-center">
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wide sm:text-sm",
              config.badge
            )}
          >
            <span
              className={cn(
                "h-2 w-2 shrink-0 rounded-full",
                isFree && "animate-pulse",
                court.status === "occupied" && "bg-red-500",
                court.status === "reserved" && "bg-amber-500",
                isFree && "bg-emerald-500"
              )}
              aria-hidden
            />
            {config.label}
          </span>
        </div>
      </div>

      <span
        className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-[var(--brand)] opacity-0 transition-opacity group-hover:opacity-25"
        aria-hidden
      />
    </Link>
  );
}
