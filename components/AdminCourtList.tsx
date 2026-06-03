"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Court = {
  id: string;
  name: string;
  status: string;
};

const statusColors: Record<string, string> = {
  free: "text-green-700",
  occupied: "text-red-700",
  reserved: "text-yellow-700",
};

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
    <ul className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white">
      {localCourts.map((court) => (
        <li
          key={court.id}
          className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-medium text-neutral-900">{court.name}</p>
            <p
              className={cn(
                "text-sm capitalize",
                statusColors[court.status] ?? "text-neutral-500"
              )}
            >
              {court.status}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={loadingId === court.id}
              onClick={() => overrideStatus(court.id, "free")}
            >
              Force Free
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={loadingId === court.id}
              onClick={() => overrideStatus(court.id, "occupied")}
            >
              Force Occupied
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
