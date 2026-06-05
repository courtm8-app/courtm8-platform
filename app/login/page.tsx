import { Suspense } from "react";
import { MarketingNav } from "@/components/MarketingNav";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/prisma";
import { AdminSignInForm } from "./admin-sign-in-form";
import { LoginTabs } from "./login-tabs";
import { OnboardForm } from "./onboard-form";

type PageProps = {
  searchParams: Promise<{ tab?: string; slug?: string }>;
};

export default async function LoginPage({ searchParams }: PageProps) {
  const { tab, slug } = await searchParams;
  const activeTab = tab === "create" ? "create" : "signin";

  const schools = await prisma.school.findMany({
    select: { slug: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <SiteHeader backHref="/" backLabel="Home" trailing={<MarketingNav />} />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <div className="border-b border-neutral-200 px-6 py-5">
            <h1 className="font-display text-xl font-bold text-neutral-900">
              {activeTab === "create" ? "Set up your school" : "Admin sign in"}
            </h1>
            <p className="mt-1 text-sm text-neutral-600">
              {activeTab === "create"
                ? "Create a new school map with courts and branding."
                : "Sign in to manage courts, download QR codes, and override status."}
            </p>
          </div>

          <Suspense
            fallback={<div className="h-12 border-b border-neutral-200" />}
          >
            <LoginTabs activeTab={activeTab} />
          </Suspense>

          <div className="p-6 sm:p-8">
            {activeTab === "create" ? (
              <OnboardForm />
            ) : (
              <AdminSignInForm schools={schools} initialSlug={slug} />
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
