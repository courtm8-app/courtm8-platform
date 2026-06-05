import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { MarketingNav } from "@/components/MarketingNav";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const steps = [
  {
    number: "1",
    title: "Scan the court QR",
    body: "Each court has a QR code posted courtside. Scan it to open that court's check-in page on your phone.",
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
    body: "The school court map updates in real time when status changes—no refresh needed. Check out when you're done.",
    accent: "border-amber-200 bg-amber-50 text-amber-900",
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <SiteHeader trailing={<MarketingNav />} />

      <main className="flex-1">
        <section className="border-b border-neutral-200 bg-white px-4 py-14 sm:py-20">
          <div className="mx-auto max-w-5xl">
            <BrandLogo
              variant="lockup"
              priority
              className="mb-8 h-10 sm:h-12"
            />
            <h1 className="font-display text-balance text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">
              Live court availability for your school
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-neutral-600">
              Courtm8 shows which courts are free, occupied, or reserved—and
              lets students check in from a QR code. Each school runs on its own
              map with data kept separate.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/schools">Find your school</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
              >
                <Link href="/login">Admin sign in</Link>
              </Button>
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
      </main>

      <SiteFooter />
    </div>
  );
}
