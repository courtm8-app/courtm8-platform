import { resolveTenant } from "@/lib/tenant";
import { notFound } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { LoginForm } from "./login-form";
import { resolveSchoolBrand, schoolBrandStyle } from "@/lib/theme";

type PageProps = {
  params: Promise<{ schoolSlug: string }>;
};

export default async function AdminLoginPage({ params }: PageProps) {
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

  const brand = resolveSchoolBrand(school.theme, school.name);

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-[color-mix(in_srgb,var(--brand)_5%,#fafafa)] px-4 py-12"
      style={schoolBrandStyle(brand)}
    >
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div
          className="px-6 py-5 text-[var(--brand-foreground)]"
          style={{
            backgroundColor: brand.primaryColor,
            color: brand.foreground,
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              {brand.shortName && (
                <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
                  {brand.shortName}
                </span>
              )}
              <h1 className="mt-1 font-display text-lg font-bold leading-tight">
                {brand.schoolFullName}
              </h1>
              <p className="mt-1 text-sm opacity-90">Admin login</p>
            </div>
            <span className="text-xs opacity-70">Courtm8</span>
          </div>
        </div>
        <div className="p-8 pt-6">
          <div className="flex justify-center">
            <BrandLogo variant="icon" href={null} />
          </div>
          <p className="mt-4 text-center font-mono text-xs text-neutral-400">
            {schoolSlug}
          </p>
          <LoginForm schoolSlug={schoolSlug} />
        </div>
      </div>
      <p className="mt-6 text-center text-sm text-neutral-500">
        <a
          href="/"
          className="font-medium text-neutral-700 hover:text-neutral-900"
        >
          Back to Courtm8
        </a>
      </p>
    </div>
  );
}
