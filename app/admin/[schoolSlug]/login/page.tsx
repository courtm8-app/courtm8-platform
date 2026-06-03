import { resolveTenant } from "@/lib/tenant";
import { notFound } from "next/navigation";
import { LoginForm } from "./login-form";

type PageProps = {
  params: Promise<{ schoolSlug: string }>;
};

export default async function AdminLoginPage({ params }: PageProps) {
  const { schoolSlug } = await params;
  try {
    await resolveTenant(schoolSlug);
  } catch (e) {
    if (e instanceof Error && e.message === "TENANT_NOT_FOUND") {
      notFound();
    }
    throw e;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-neutral-900">Admin Login</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Enter the admin password for this school
        </p>
        <LoginForm schoolSlug={schoolSlug} />
      </div>
    </div>
  );
}
