import { cn } from "@/lib/utils";

const items = [
  { status: "free", label: "Free", dot: "bg-emerald-500" },
  { status: "occupied", label: "Occupied", dot: "bg-red-500" },
  { status: "reserved", label: "Reserved", dot: "bg-amber-500" },
] as const;

export function StatusLegend({ className }: { className?: string }) {
  return (
    <ul
      className={cn("flex flex-wrap items-center gap-4 sm:gap-6", className)}
      aria-label="Court status legend"
    >
      {items.map((item) => (
        <li key={item.status} className="flex items-center gap-2 text-sm">
          <span
            className={cn("h-2.5 w-2.5 rounded-full", item.dot)}
            aria-hidden
          />
          <span className="text-neutral-600">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
