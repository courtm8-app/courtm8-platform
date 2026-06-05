"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckinCardSkeleton,
  CheckinStatusHero,
  CheckinStatusPill,
} from "@/components/CheckinStatusPill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Court = {
  id: string;
  name: string;
  status: string;
};

type StoredCheckin = {
  checkinId: string;
  checkerName: string;
  checkinTime: string;
};

type FlowState = "loading" | "free" | "checked-in" | "checked-out" | "occupied";

function storageKey(courtId: string) {
  return `courtm8-checkin-${courtId}`;
}

function formatElapsed(checkinTime: string) {
  const seconds = Math.floor(
    (Date.now() - new Date(checkinTime).getTime()) / 1000
  );
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

function CheckinCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white shadow-sm">
      {children}
    </div>
  );
}

export function CheckinFlow({
  court,
  schoolSlug,
  schoolName,
  initialStatus,
}: {
  court: Court;
  schoolSlug: string;
  schoolName: string;
  initialStatus: string;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [flowState, setFlowState] = useState<FlowState>("loading");
  const [checkerName, setCheckerName] = useState("");
  const [storedCheckin, setStoredCheckin] = useState<StoredCheckin | null>(
    null
  );
  const [elapsed, setElapsed] = useState("0:00");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apiBase = `/api/${schoolSlug}/courts/${court.id}`;

  const resolveFlowState = useCallback(
    (courtStatus: string, local: StoredCheckin | null): FlowState => {
      if (local) {
        return "checked-in";
      }
      if (courtStatus === "free") {
        return "free";
      }
      return "occupied";
    },
    []
  );

  useEffect(() => {
    const stored = localStorage.getItem(storageKey(court.id));
    let local: StoredCheckin | null = null;
    if (stored) {
      try {
        local = JSON.parse(stored) as StoredCheckin;
        setStoredCheckin(local);
      } catch {
        localStorage.removeItem(storageKey(court.id));
      }
    }

    fetch(apiBase)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const courtStatus = data?.status ?? initialStatus;
        setStatus(courtStatus);
        setFlowState(resolveFlowState(courtStatus, local));
      })
      .catch(() => {
        setFlowState(resolveFlowState(initialStatus, local));
      });
  }, [apiBase, court.id, initialStatus, resolveFlowState]);

  useEffect(() => {
    if (flowState !== "checked-in" || !storedCheckin) return;

    const tick = () => {
      setElapsed(formatElapsed(storedCheckin.checkinTime));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [flowState, storedCheckin]);

  async function handleCheckin() {
    if (!checkerName.trim()) {
      setError("Please enter your name");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${apiBase}/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkerName: checkerName.trim() }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Check-in failed");
      }

      const checkin = await res.json();
      const stored: StoredCheckin = {
        checkinId: checkin.id,
        checkerName: checkin.checkerName,
        checkinTime: checkin.checkinTime,
      };

      localStorage.setItem(storageKey(court.id), JSON.stringify(stored));
      setStoredCheckin(stored);
      setStatus("occupied");
      setFlowState("checked-in");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check-in failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckout() {
    if (!storedCheckin) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${apiBase}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkinId: storedCheckin.checkinId }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Check-out failed");
      }

      localStorage.removeItem(storageKey(court.id));
      setStoredCheckin(null);
      setStatus("free");
      setFlowState("checked-out");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check-out failed");
    } finally {
      setLoading(false);
    }
  }

  if (flowState === "loading") {
    return (
      <CheckinCard>
        <CheckinCardSkeleton />
      </CheckinCard>
    );
  }

  if (flowState === "occupied") {
    return (
      <CheckinCard>
        <div className="px-6 py-8 text-center">
          <CheckinStatusHero status="occupied" courtName={court.name} />
          <p className="mt-6 text-neutral-600">
            This court is in use. Check the live map for another free court.
          </p>
          <Button asChild className="mt-8 w-full" size="lg" variant="outline">
            <Link href={`/${schoolSlug}`}>Back to {schoolName}</Link>
          </Button>
        </div>
      </CheckinCard>
    );
  }

  if (flowState === "checked-out") {
    return (
      <CheckinCard>
        <div className="px-6 py-8 text-center">
          <CheckinStatusPill status="free" />
          <h1 className="mt-6 font-display text-xl font-semibold text-neutral-900">
            Thanks for playing
          </h1>
          <p className="mt-2 text-neutral-600">Court released for the next group.</p>
          <Button asChild className="mt-8 w-full" size="lg" variant="brand">
            <Link href={`/${schoolSlug}`}>Back to court map</Link>
          </Button>
        </div>
      </CheckinCard>
    );
  }

  if (flowState === "checked-in" && storedCheckin) {
    return (
      <CheckinCard>
        <div className="px-6 py-8 text-center">
          <p className="text-sm font-medium uppercase tracking-wide text-neutral-500">
            Active session
          </p>
          <h1 className="mt-2 font-display text-lg font-semibold text-neutral-900">
            {court.name}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Checked in as {storedCheckin.checkerName}
          </p>
          <p className="mt-8 font-mono text-4xl tabular-nums text-[var(--brand)]">
            {elapsed}
          </p>
          <p className="mt-1 text-sm text-neutral-500">Time on court</p>
          {error && (
            <p className="mt-4 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <Button
            className="mt-8 w-full"
            size="lg"
            variant="destructive"
            onClick={handleCheckout}
            disabled={loading}
          >
            {loading ? "Checking out…" : "Check Out"}
          </Button>
        </div>
      </CheckinCard>
    );
  }

  return (
    <CheckinCard>
      <div className="px-6 py-8">
        <CheckinStatusHero status={status} courtName={court.name} />

        <div className="mt-8 space-y-4">
          <Input
            placeholder="Your name"
            value={checkerName}
            onChange={(e) => setCheckerName(e.target.value)}
            className="text-base"
            autoComplete="name"
          />
          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <Button
            className="w-full"
            size="lg"
            variant="brand"
            onClick={handleCheckin}
            disabled={loading || status !== "free"}
          >
            {loading ? "Checking in…" : "Check In"}
          </Button>
          <Button asChild variant="outline" className="w-full" size="lg">
            <Link href={`/${schoolSlug}`}>Back to all courts</Link>
          </Button>
        </div>
      </div>
    </CheckinCard>
  );
}
