import { notFound } from "next/navigation";
import { CourtGrid } from "@/components/CourtGrid";
import { SchoolTenantShell } from "@/components/SchoolTenantShell";
import { summarizeCourts } from "@/lib/court-stats";
import { resolveTenant } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";

type PageProps = {
  params: Promise<{ schoolSlug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { schoolSlug } = await params;
  try {
    const school = await resolveTenant(schoolSlug);
    return { title: school.name };
  } catch {
    return { title: "Courtm8" };
  }
}

export default async function SchoolCourtMapPage({ params }: PageProps) {
  const { schoolSlug } = await params;
  let school;
  try {
    school = await resolveTenant(schoolSlug);
  } catch (e) {
    if (e instanceof Error && e.message === "TENANT_NOT_FOUND") {
      notFound();
    }
    throw e;
  }

  const courts = await prisma.court.findMany({
    where: { schoolId: school.id },
    orderBy: { name: "asc" },
  });

  const summary = summarizeCourts(courts);

  return (
    <SchoolTenantShell
      schoolName={school.name}
      schoolSlug={schoolSlug}
      theme={school.theme}
      contextLabel="Live court map"
      summary={summary}
      adminHref={`/admin/${schoolSlug}`}
      showSummary
      showLegend
      subtitle="Tap a court to check in or view status. Updates appear without refreshing."
    >
      <main className="mx-auto max-w-6xl px-4 py-8">
        <CourtGrid
          initialCourts={courts}
          schoolSlug={schoolSlug}
          schoolId={school.id}
        />
      </main>
    </SchoolTenantShell>
  );
}
