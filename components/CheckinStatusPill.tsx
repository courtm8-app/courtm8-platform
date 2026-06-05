import { cn } from "@/lib/utils";

const config = {
  free: {
    label: "Free",
    dot: "bg-emerald-500",
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  },
  occupied: {
    label: "Occupied",
    dot: "bg-red-500",
    pill: "bg-red-50 text-red-800 ring-red-200",
  },
  reserved: {
    label: "Reserved",
    dot: "bg-amber-500",
    pill: "bg-amber-50 text-amber-900 ring-amber-200",
  },
} as const;

export function CheckinStatusPill({ status }: { status: string }) {
  const item =
    status in config
      ? config[status as keyof typeof config]
      : config.free;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ring-inset",
        item.pill
      )}
    >
      <span className={cn("h-2 w-2 rounded-full", item.dot)} aria-hidden />
      {item.label}
    </span>
  );
}

function MiniCourtLines({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 56"
      className={cn("mx-auto h-14 w-24 text-neutral-300", className)}
      aria-hidden
    >
      <rect
        x="4"
        y="4"
        width="72"
        height="48"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <line x1="40" y1="4" x2="40" y2="52" stroke="currentColor" strokeWidth="1" />
      <line x1="4" y1="28" x2="76" y2="28" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function CheckinStatusHero({
  status,
  courtName,
}: {
  status: string;
  courtName: string;
}) {
  return (
    <div className="text-center">
      <MiniCourtLines />
      <h1 className="mt-4 font-display text-xl font-semibold text-neutral-900 sm:text-2xl">
        {courtName}
      </h1>
      <div className="mt-3 flex justify-center">
        <CheckinStatusPill status={status} />
      </div>
    </div>
  );
}

export function CheckinCardSkeleton() {
  return (
    <div className="space-y-4 px-6 py-8" aria-busy="true" aria-label="Loading">
      <div className="mx-auto h-14 w-24 rounded bg-neutral-100" />
      <div className="mx-auto h-6 w-40 rounded bg-neutral-100" />
      <div className="mx-auto h-8 w-24 rounded-full bg-neutral-100" />
      <div className="mt-6 h-12 w-full rounded-md bg-neutral-100" />
      <div className="h-12 w-full rounded-md bg-neutral-100" />
    </div>
  );
}
