import { SchoolBrandedHeader } from "@/components/SchoolBrandedHeader";
import type { CourtSummary } from "@/lib/court-stats";
import { resolveSchoolBrand } from "@/lib/theme";

type SchoolPageHeaderProps = {
  schoolName: string;
  schoolSlug: string;
  theme: unknown;
  summary: CourtSummary;
  adminHref?: string;
};

/** @deprecated Prefer SchoolTenantShell — kept for direct imports if needed */
export function SchoolPageHeader({
  schoolName,
  schoolSlug,
  theme,
  summary,
  adminHref,
}: SchoolPageHeaderProps) {
  const brand = resolveSchoolBrand(theme, schoolName);

  return (
    <SchoolBrandedHeader
      schoolName={schoolName}
      schoolSlug={schoolSlug}
      brand={brand}
      contextLabel="Live court map"
      summary={summary}
      adminHref={adminHref}
      showSummary
      showLegend
      subtitle="Tap a court to check in or view status. Updates appear without refreshing."
    />
  );
}
