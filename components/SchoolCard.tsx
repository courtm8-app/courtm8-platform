import Link from "next/link";
import { Button } from "@/components/ui/button";
import { summarizeCourts } from "@/lib/court-stats";
import { getPrimaryColor, type SchoolTheme } from "@/lib/theme";

type SchoolCardProps = {
  name: string;
  slug: string;
  theme: unknown;
  courts: { status: string }[];
};

export function SchoolCard({ name, slug, theme, courts }: SchoolCardProps) {
  const schoolTheme = theme as SchoolTheme;
  const primaryColor = getPrimaryColor(theme);
  const summary = summarizeCourts(courts);

  return (
    <article
      className="flex flex-col rounded-2xl border border-neutral-200 border-l-4 bg-white p-6 shadow-sm"
      style={{ borderLeftColor: primaryColor }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-neutral-900">
            {name}
          </h3>
          {schoolTheme.shortName && (
            <p className="mt-0.5 text-sm text-neutral-500">
              {schoolTheme.shortName}
            </p>
          )}
        </div>
        <span
          className="h-10 w-10 shrink-0 rounded-lg border border-neutral-200"
          style={{ backgroundColor: primaryColor }}
          title="School accent color"
          aria-hidden
        />
      </div>
      <p className="mt-4 text-sm text-neutral-600">
        <span className="font-medium tabular-nums text-neutral-900">
          {summary.free}
        </span>{" "}
        free ·{" "}
        <span className="font-medium tabular-nums text-neutral-900">
          {summary.occupied}
        </span>{" "}
        occupied · {summary.total} courts
      </p>
      <div className="mt-6">
        <Button
          asChild
          variant="brand"
          size="default"
          className="w-full"
          style={{ "--brand": primaryColor } as React.CSSProperties}
        >
          <Link href={`/${slug}`}>Open map</Link>
        </Button>
      </div>
    </article>
  );
}
