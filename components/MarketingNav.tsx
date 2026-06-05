import Link from "next/link";

export function MarketingNav() {
  return (
    <nav
      className="flex items-center gap-4 text-sm font-medium"
      aria-label="Main"
    >
      <Link
        href="/schools"
        className="text-neutral-600 transition-colors hover:text-neutral-900"
      >
        Schools
      </Link>
      <Link
        href="/login"
        className="text-neutral-600 transition-colors hover:text-neutral-900"
      >
        Admin
      </Link>
    </nav>
  );
}
