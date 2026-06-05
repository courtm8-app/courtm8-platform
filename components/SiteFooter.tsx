import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-white px-4 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <BrandLogo variant="lockup" href="/" />
        <nav
          className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-600"
          aria-label="Footer"
        >
          <Link
            href="/demo-north-high"
            className="transition-colors hover:text-neutral-900"
          >
            North demo
          </Link>
          <Link
            href="/demo-south-high"
            className="transition-colors hover:text-neutral-900"
          >
            South demo
          </Link>
          <Link
            href="/admin/demo-north-high"
            className="transition-colors hover:text-neutral-900"
          >
            Admin
          </Link>
          <a
            href="https://courtm8.app"
            className="transition-colors hover:text-neutral-900"
            target="_blank"
            rel="noopener noreferrer"
          >
            courtm8.app
          </a>
        </nav>
      </div>
      <p className="mx-auto mt-6 max-w-6xl text-xs text-neutral-500">
        Live court check-in and availability for high schools.
      </p>
    </footer>
  );
}
