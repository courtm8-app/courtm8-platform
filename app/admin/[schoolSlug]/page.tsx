import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import { AdminCourtList } from "@/components/AdminCourtList";
import { AdminQrCodes } from "@/components/AdminQrCodes";
import { SchoolTenantShell } from "@/components/SchoolTenantShell";
import { logoutAdminAction } from "./actions";
import { resolveTenant } from "@/lib/tenant";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

type PageProps = {
  params: Promise<{ schoolSlug: string }>;
};

async function requireAdmin() {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session")?.value;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!session || !adminPassword || session !== adminPassword) {
    return false;
  }
  return true;
}

export default async function AdminPage({ params }: PageProps) {
  const { schoolSlug } = await params;
  const isAdmin = await requireAdmin();
  if (!isAdmin) {
    redirect(`/login?slug=${encodeURIComponent(schoolSlug)}`);
  }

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

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const qrItems = await Promise.all(
    courts.map(async (court) => {
      const url = `${appUrl}/${schoolSlug}/court/${court.id}/checkin`;
      const dataUrl = await QRCode.toDataURL(url, { margin: 2, width: 256 });
      return {
        courtId: court.id,
        courtName: court.name,
        dataUrl,
        url,
      };
    })
  );

  return (
    <SchoolTenantShell
      schoolName={school.name}
      schoolSlug={schoolSlug}
      theme={school.theme}
      contextLabel="Admin"
      backHref={`/${schoolSlug}`}
      backLabel="Live map"
      trailing={
        <form action={logoutAdminAction}>
          <input type="hidden" name="schoolSlug" value={schoolSlug} />
          <Button type="submit" variant="outline" size="sm">
            Logout
          </Button>
        </form>
      }
    >
      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8">
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-neutral-900">
            Court overrides
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Force a court free or occupied when check-in was missed
          </p>
          <div className="mt-6">
            <AdminCourtList
              courts={courts.map((c) => ({
                id: c.id,
                name: c.name,
                status: c.status,
              }))}
              schoolSlug={schoolSlug}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-neutral-900">
            QR codes
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Scan to open the check-in page for each court. Download PNGs for
            printing.
          </p>
          <div className="mt-6">
            <AdminQrCodes items={qrItems} />
          </div>
        </section>
      </main>
    </SchoolTenantShell>
  );
}
