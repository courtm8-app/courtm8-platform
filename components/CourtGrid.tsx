"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@/lib/supabase/browser";
import { CourtCard, type Court } from "@/components/CourtCard";

export function CourtGrid({
  initialCourts,
  schoolSlug,
  schoolId,
}: {
  initialCourts: Court[];
  schoolSlug: string;
  schoolId: string;
}) {
  const [courts, setCourts] = useState<Court[]>(initialCourts);

  useEffect(() => {
    const supabase = createBrowserClient();

    const channel = supabase
      .channel(`courts-${schoolId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "courts",
          filter: `school_id=eq.${schoolId}`,
        },
        (payload) => {
          const updated = payload.new as {
            id: string;
            status: string;
            name?: string;
            school_id?: string;
          };

          setCourts((prev) =>
            prev.map((court) =>
              court.id === updated.id
                ? { ...court, status: updated.status }
                : court
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schoolId]);

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
      {courts.map((court) => (
        <CourtCard key={court.id} court={court} schoolSlug={schoolSlug} />
      ))}
    </div>
  );
}
