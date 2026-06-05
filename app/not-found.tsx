import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4">
      <BrandLogo variant="lockup" className="mb-8" />
      <h1 className="font-display text-2xl font-bold text-neutral-900">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-center text-neutral-600">
        This school or court doesn&apos;t exist, or the link may be outdated.
      </p>
      <Button asChild className="mt-8" size="lg">
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  );
}
