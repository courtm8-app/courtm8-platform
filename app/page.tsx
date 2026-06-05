import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { summarizeCourts } from "@/lib/court-stats";
import { prisma } from "@/lib/prisma";
import { getPrimaryColor, type SchoolTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const DEMO_SLUGS = ["demo-north-high", "demo-south-high"] as const;

const steps = [
  {
    number: "1",
    title: "Scan the court QR",
    body: "Each court has a QR code posted courtside. Scan it to open that court’s check-in page on your phone.",
    accent: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  {
    number: "2",
    title: "Check in with your name",
    body: "Enter your name and tap Check In. The court flips to occupied and your session is saved on this device.",
    accent: "border-red-200 bg-red-50 text-red-800",
  },
  {
    number: "3",
    title: "Everyone sees the live map",
    body: "The school court map updates in real time when status changes—no refresh needed. Check out when you’re done.",
    accent: "border-amber-200 bg-amber-50 text-amber-900",
  },
] as const;

export default async function HomePage() {
  const schools = await prisma.school.findMany({
    where: { slug: { in: [...DEMO_SLUGS] } },
    include: {
      courts: { select: { status: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <SiteHeader />

      <main className="flex-1">
        <section className="border-b border-neutral-200 bg-white px-4 py-14 sm:py-20">
          <div className="mx-auto max-w-5xl">
            <BrandLogo variant="lockup" priority className="mb-8 h-10 sm:h-12" />
            <h1 className="font-display text-balance text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">
              Live court availability for your school
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-neutral-600">
              Courtm8 shows which courts are free, occupied, or reserved—and lets
              students check in from a QR code. Each school runs on its own map
              with data kept separate.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/demo-north-high">Open North demo (4 courts)</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link href="/demo-south-high">Open South demo (8 courts)</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="section-band px-4 py-14 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-2xl font-bold text-neutral-900">
              Try the demos
            </h2>
            <p className="mt-2 max-w-xl text-neutral-600">
              Each school has its own color and isolated courts—open both demos
              side by side to compare. Counts reflect live database status.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {schools.map((school) => {
                const theme = school.theme as SchoolTheme;
                const primaryColor = getPrimaryColor(school.theme);
                const summary = summarizeCourts(school.courts);

                return (
                  <article
                    key={school.id}
                    className="flex flex-col rounded-2xl border border-neutral-200 border-l-4 bg-white p-6 shadow-sm"
                    style={{ borderLeftColor: primaryColor }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-neutral-900">
                          {school.name}
                        </h3>
                        {theme.shortName && (
                          <p className="mt-0.5 text-sm text-neutral-500">
                            {theme.shortName} campus demo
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
                    <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                      <Button asChild variant="brand" size="default" className="flex-1" style={{ "--brand": primaryColor } as React.CSSProperties}>
                        <Link href={`/${school.slug}`}>Live map</Link>
                      </Button>
                      <Button asChild variant="outline" size="default" className="flex-1">
                        <Link href={`/admin/${school.slug}`}>Admin</Link>
                      </Button>
                    </div>
                  </article>
                );
              })}
              {schools.length === 0 && (
                <p className="text-sm text-neutral-500 sm:col-span-2">
                  Run{" "}
                  <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs">
                    npm run db:seed
                  </code>{" "}
                  to load demo schools.
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="section-band-alt px-4 py-14 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-2xl font-bold text-neutral-900">
              How it works
            </h2>
            <ol className="mt-8 grid gap-6 sm:grid-cols-3">
              {steps.map((step) => (
                <li
                  key={step.number}
                  className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6"
                >
                  <span
                    className={cn(
                      "inline-flex h-8 w-8 items-center justify-center rounded-full border text-sm font-semibold",
                      step.accent
                    )}
                  >
                    {step.number}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-neutral-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section-band px-4 py-14 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="font-display text-2xl font-bold text-neutral-900">
              For administrators
            </h2>
            <ul className="mt-6 max-w-2xl space-y-3 text-neutral-600">
              <li className="flex gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-900" aria-hidden />
                <span>
                  Force a court to free or occupied when someone forgets to check
                  out.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-900" aria-hidden />
                <span>
                  Download QR codes per court for printing and posting.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-900" aria-hidden />
                <span>
                  Sessions auto-release after 90 minutes; each school’s data
                  stays isolated.
                </span>
              </li>
            </ul>
            <Button asChild className="mt-8" size="lg">
              <Link href="/admin/demo-north-high">North High admin panel</Link>
            </Button>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
