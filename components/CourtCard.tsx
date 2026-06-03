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
    dot: "bg-green-500",
    text: "text-green-700",
  },
  occupied: {
    label: "Occupied",
    dot: "bg-red-500",
    text: "text-red-700",
  },
  reserved: {
    label: "Reserved",
    dot: "bg-yellow-500",
    text: "text-yellow-700",
  },
} as const;

function getStatusConfig(status: string) {
  if (status in statusConfig) {
    return statusConfig[status as keyof typeof statusConfig];
  }
  return statusConfig.free;
}

export function CourtCard({
  court,
  schoolSlug,
}: {
  court: Court;
  schoolSlug: string;
}) {
  const config = getStatusConfig(court.status);

  return (
    <Link
      href={`/${schoolSlug}/court/${court.id}/checkin`}
      className={cn(
        "block rounded-xl border border-neutral-200 bg-white p-6 transition-all",
        "hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99]"
      )}
    >
      <h3 className="text-lg font-semibold text-neutral-900">{court.name}</h3>
      <div className="mt-4 flex min-h-[44px] items-center gap-2">
        <span
          className={cn("h-3 w-3 shrink-0 rounded-full", config.dot)}
          aria-hidden
        />
        <span className={cn("text-sm font-medium", config.text)}>
          {config.label}
        </span>
      </div>
    </Link>
  );
}
