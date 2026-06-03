import { notFound } from "next/navigation";
import { CourtGrid } from "@/components/CourtGrid";
import { resolveTenant } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
import { getPrimaryColor } from "@/lib/theme";
import type { Metadata } from "next";

type PageProps = {
  params: { schoolSlug: string };
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  try {
    const school = await resolveTenant(params.schoolSlug);
    return { title: `${school.name} — Courtm8` };
  } catch {
    return { title: "Courtm8" };
  }
}

export default async function SchoolCourtMapPage({ params }: PageProps) {
  let school;
  try {
    school = await resolveTenant(params.schoolSlug);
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

  const primaryColor = getPrimaryColor(school.theme);

  return (
    <div
      className="min-h-screen"
      style={{ "--brand": primaryColor } as React.CSSProperties}
    >
      <header className="border-b border-neutral-200 bg-white px-4 py-6">
        <h1 className="text-2xl font-bold text-neutral-900">{school.name}</h1>
        <p className="mt-1 text-sm text-neutral-500">Live court availability</p>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <p className="mb-6 text-sm text-neutral-500">
          Tap a court to check in or view status.
        </p>
        <CourtGrid
          initialCourts={courts}
          schoolSlug={params.schoolSlug}
          schoolId={school.id}
        />
      </main>
    </div>
  );
}
