import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import { AdminCourtList } from "@/components/AdminCourtList";
import { AdminQrCodes } from "@/components/AdminQrCodes";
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
    redirect(`/admin/${schoolSlug}/login`);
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
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white px-4 py-6">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">
              {school.name}
            </h1>
            <p className="text-sm text-neutral-500">Admin Panel</p>
          </div>
          <form action={logoutAdminAction}>
            <input type="hidden" name="schoolSlug" value={schoolSlug} />
            <Button type="submit" variant="outline">
              Logout
            </Button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-12 px-4 py-8">
        <section>
          <h2 className="mb-4 text-lg font-semibold text-neutral-900">
            Courts
          </h2>
          <AdminCourtList
            courts={courts.map((c) => ({
              id: c.id,
              name: c.name,
              status: c.status,
            }))}
            schoolSlug={schoolSlug}
          />
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold text-neutral-900">
            QR Codes
          </h2>
          <p className="mb-4 text-sm text-neutral-500">
            Scan to open the check-in page for each court
          </p>
          <AdminQrCodes items={qrItems} />
        </section>
      </main>
    </div>
  );
}
