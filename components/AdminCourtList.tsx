"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Court = {
  id: string;
  name: string;
  status: string;
};

const statusStyles: Record<
  string,
  { label: string; dot: string; text: string }
> = {
  free: {
    label: "Free",
    dot: "bg-emerald-500",
    text: "text-emerald-800",
  },
  occupied: {
    label: "Occupied",
    dot: "bg-red-500",
    text: "text-red-800",
  },
  reserved: {
    label: "Reserved",
    dot: "bg-amber-500",
    text: "text-amber-900",
  },
};

function getStatusStyle(status: string) {
  return statusStyles[status] ?? statusStyles.free;
}

export function AdminCourtList({
  courts,
  schoolSlug,
}: {
  courts: Court[];
  schoolSlug: string;
}) {
  const [localCourts, setLocalCourts] = useState(courts);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function overrideStatus(courtId: string, status: string) {
    setLoadingId(courtId);

    try {
      const res = await fetch(
        `/api/${schoolSlug}/courts/${courtId}/override`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );

      if (res.ok) {
        const updated = await res.json();
        setLocalCourts((prev) =>
          prev.map((c) =>
            c.id === courtId ? { ...c, status: updated.status } : c
          )
        );
      }
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <ul className="divide-y divide-neutral-100">
      {localCourts.map((court) => {
        const style = getStatusStyle(court.status);
        const isLoading = loadingId === court.id;

        return (
          <li
            key={court.id}
            className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-medium text-neutral-900">{court.name}</p>
              <p
                className={cn(
                  "mt-1 flex items-center gap-2 text-sm font-medium",
                  style.text
                )}
              >
                <span
                  className={cn("h-2 w-2 rounded-full", style.dot)}
                  aria-hidden
                />
                {style.label}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={isLoading}
                onClick={() => overrideStatus(court.id, "free")}
              >
                {isLoading ? "…" : "Force free"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={isLoading}
                onClick={() => overrideStatus(court.id, "occupied")}
              >
                Force occupied
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
