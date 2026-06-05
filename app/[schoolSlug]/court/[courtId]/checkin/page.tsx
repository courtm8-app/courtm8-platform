import { notFound } from "next/navigation";
import { CheckinFlow } from "@/components/CheckinFlow";
import { SchoolTenantShell } from "@/components/SchoolTenantShell";
import { getCourtForSchool } from "@/lib/courts";
import { resolveTenant } from "@/lib/tenant";

type PageProps = {
  params: Promise<{ schoolSlug: string; courtId: string }>;
};

export default async function CheckinPage({ params }: PageProps) {
  const { schoolSlug, courtId } = await params;
  let school;
  try {
    school = await resolveTenant(schoolSlug);
  } catch (e) {
    if (e instanceof Error && e.message === "TENANT_NOT_FOUND") {
      notFound();
    }
    throw e;
  }

  const court = await getCourtForSchool(school.id, courtId);

  if (!court) {
    notFound();
  }

  return (
    <SchoolTenantShell
      schoolName={school.name}
      schoolSlug={schoolSlug}
      theme={school.theme}
      contextLabel="Check-in"
      backHref={`/${schoolSlug}`}
      backLabel="All courts"
    >
      <main className="mx-auto max-w-md px-4 py-8">
        <CheckinFlow
          court={{ id: court.id, name: court.name, status: court.status }}
          schoolSlug={schoolSlug}
          schoolName={school.name}
          initialStatus={court.status}
        />
      </main>
    </SchoolTenantShell>
  );
}
