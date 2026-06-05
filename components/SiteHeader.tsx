import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { cn } from "@/lib/utils";

type SiteHeaderProps = {
  schoolName?: string;
  backHref?: string;
  backLabel?: string;
  trailing?: React.ReactNode;
  compact?: boolean;
  className?: string;
};

export function SiteHeader({
  schoolName,
  backHref,
  backLabel = "Back",
  trailing,
  compact = false,
  className,
}: SiteHeaderProps) {
  return (
    <header
      className={cn(
        "border-b border-neutral-200 bg-white",
        compact ? "px-4 py-3" : "px-4 py-4 sm:py-5",
        className
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          <BrandLogo variant={compact ? "icon" : "lockup"} />
          {schoolName && (
            <div className="min-w-0 border-l border-neutral-200 pl-3 sm:pl-4">
              <p className="truncate text-sm font-medium text-neutral-900 sm:text-base">
                {schoolName}
              </p>
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {backHref && (
            <Link
              href={backHref}
              className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
            >
              {backLabel}
            </Link>
          )}
          {trailing}
        </div>
      </div>
    </header>
  );
}
