import Link from "next/link";
import { MarketingNav } from "@/components/MarketingNav";
import { SchoolCard } from "@/components/SchoolCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";

export default async function SchoolsPage() {
  const schools = await prisma.school.findMany({
    include: {
      courts: { select: { status: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <SiteHeader backHref="/" backLabel="Home" trailing={<MarketingNav />} />

      <main className="flex-1 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
            Schools
          </h1>
          <p className="mt-3 max-w-xl text-neutral-600">
            Select your school to view live court availability. Status updates
            in real time across all connected devices.
          </p>

          {schools.length > 0 ? (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {schools.map((school) => (
                <SchoolCard
                  key={school.id}
                  name={school.name}
                  slug={school.slug}
                  theme={school.theme}
                  courts={school.courts}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
              <p className="text-neutral-600">
                No schools have been set up yet.
              </p>
              <Button asChild className="mt-6" size="lg">
                <Link href="/login?tab=create">Create the first school</Link>
              </Button>
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
