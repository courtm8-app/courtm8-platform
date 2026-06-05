import { SchoolBrandedHeader } from "@/components/SchoolBrandedHeader";
import type { CourtSummary } from "@/lib/court-stats";
import {
  resolveSchoolBrand,
  schoolBrandStyle,
  type ResolvedSchoolBrand,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

type SchoolTenantShellProps = {
  schoolName: string;
  schoolSlug: string;
  theme: unknown;
  contextLabel: string;
  children: React.ReactNode;
  summary?: CourtSummary;
  adminHref?: string;
  backHref?: string;
  backLabel?: string;
  trailing?: React.ReactNode;
  showLegend?: boolean;
  showSummary?: boolean;
  subtitle?: string;
  mainClassName?: string;
  brand?: ResolvedSchoolBrand;
};

export function SchoolTenantShell({
  schoolName,
  schoolSlug,
  theme,
  contextLabel,
  children,
  summary,
  adminHref,
  backHref,
  backLabel,
  trailing,
  showLegend = false,
  showSummary = false,
  subtitle,
  mainClassName,
  brand: brandProp,
}: SchoolTenantShellProps) {
  const brand = brandProp ?? resolveSchoolBrand(theme, schoolName);

  return (
    <div
      className={cn(
        "min-h-screen bg-[color-mix(in_srgb,var(--brand)_5%,#fafafa)]",
        mainClassName
      )}
      style={schoolBrandStyle(brand)}
    >
      <SchoolBrandedHeader
        schoolName={schoolName}
        schoolSlug={schoolSlug}
        brand={brand}
        contextLabel={contextLabel}
        summary={summary}
        adminHref={adminHref}
        backHref={backHref}
        backLabel={backLabel}
        trailing={trailing}
        showLegend={showLegend}
        showSummary={showSummary}
        subtitle={subtitle}
      />
      {children}
    </div>
  );
}
