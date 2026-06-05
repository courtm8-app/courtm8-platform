import Link from "next/link";
import { StatusLegend } from "@/components/StatusLegend";
import type { CourtSummary } from "@/lib/court-stats";
import type { ResolvedSchoolBrand } from "@/lib/theme";
import { cn } from "@/lib/utils";

type SchoolBrandedHeaderProps = {
  schoolName: string;
  schoolSlug: string;
  brand: ResolvedSchoolBrand;
  contextLabel: string;
  summary?: CourtSummary;
  adminHref?: string;
  backHref?: string;
  backLabel?: string;
  trailing?: React.ReactNode;
  showLegend?: boolean;
  showSummary?: boolean;
  subtitle?: string;
};

function SummaryChip({
  count,
  label,
  dotClass,
}: {
  count: number;
  label: string;
  dotClass: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-sm text-neutral-700">
      <span className={cn("h-2 w-2 rounded-full", dotClass)} aria-hidden />
      <span className="font-medium tabular-nums">{count}</span>
      <span className="text-neutral-500">{label}</span>
    </span>
  );
}

export function SchoolBrandedHeader({
  schoolName,
  schoolSlug,
  brand,
  contextLabel,
  summary,
  adminHref,
  backHref,
  backLabel = "Back",
  trailing,
  showLegend = false,
  showSummary = false,
  subtitle,
}: SchoolBrandedHeaderProps) {
  const displayName = brand.schoolFullName || schoolName;

  return (
    <header className="border-b border-neutral-200">
      <div
        className="bg-[var(--brand)] text-[var(--brand-foreground)]"
        style={
          {
            "--brand": brand.primaryColor,
            "--brand-foreground": brand.foreground,
          } as React.CSSProperties
        }
      >
        <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {brand.shortName && (
                  <span className="rounded-md border border-[var(--brand-foreground)]/25 bg-[var(--brand-foreground)]/10 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider">
                    {brand.shortName}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-foreground)]/20 bg-[var(--brand-foreground)]/10 px-2.5 py-0.5 text-xs font-medium">
                  <span
                    className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400"
                    aria-hidden
                  />
                  Live
                </span>
              </div>
              <h1 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {displayName}
              </h1>
              <p className="mt-1 text-sm opacity-90">
                {contextLabel}
                <span className="mx-2 opacity-50" aria-hidden>
                  ·
                </span>
                <span className="font-mono text-xs opacity-80">{schoolSlug}</span>
              </p>
              {subtitle && (
                <p className="mt-2 max-w-xl text-sm opacity-85">{subtitle}</p>
              )}
            </div>
            <Link
              href="/"
              className="shrink-0 text-xs font-medium opacity-70 transition-opacity hover:opacity-100"
            >
              Courtm8
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {backHref && (
              <Link
                href={backHref}
                className="text-sm font-medium text-neutral-600 transition-colors hover:text-[var(--brand)]"
              >
                ← {backLabel}
              </Link>
            )}
            {adminHref && (
              <Link
                href={adminHref}
                className="text-sm font-medium text-neutral-600 transition-colors hover:text-[var(--brand)]"
              >
                Admin
              </Link>
            )}
            {trailing}
          </div>

          {showSummary && summary && (
            <div className="flex flex-wrap gap-2">
              <SummaryChip
                count={summary.free}
                label="free"
                dotClass="bg-emerald-500"
              />
              <SummaryChip
                count={summary.occupied}
                label="occupied"
                dotClass="bg-red-500"
              />
              {summary.reserved > 0 && (
                <SummaryChip
                  count={summary.reserved}
                  label="reserved"
                  dotClass="bg-amber-500"
                />
              )}
              <span className="inline-flex items-center px-2 text-sm text-neutral-500">
                {summary.total} courts
              </span>
            </div>
          )}
        </div>

        {showLegend && (
          <div className="mx-auto max-w-6xl border-t border-neutral-100 px-4 pb-4">
            <StatusLegend />
          </div>
        )}
      </div>
    </header>
  );
}
