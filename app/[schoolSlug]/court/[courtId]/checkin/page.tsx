import { notFound } from "next/navigation";
import { CheckinFlow } from "@/components/CheckinFlow";
import { getCourtForSchool } from "@/lib/courts";
import { resolveTenant } from "@/lib/tenant";
import { getPrimaryColor } from "@/lib/theme";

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

  const primaryColor = getPrimaryColor(school.theme);

  return (
    <div
      className="min-h-screen bg-neutral-50"
      style={{ "--brand": primaryColor } as React.CSSProperties}
    >
      <CheckinFlow
        court={{ id: court.id, name: court.name, status: court.status }}
        schoolSlug={schoolSlug}
        initialStatus={court.status}
      />
    </div>
  );
}
