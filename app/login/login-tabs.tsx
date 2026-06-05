"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

type LoginTab = "signin" | "create";

export function LoginTabs({ activeTab }: { activeTab: LoginTab }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug");

  function hrefFor(tab: LoginTab) {
    const params = new URLSearchParams();
    params.set("tab", tab);
    if (slug && tab === "signin") {
      params.set("slug", slug);
    }
    return `${pathname}?${params.toString()}`;
  }

  const tabs: { id: LoginTab; label: string }[] = [
    { id: "signin", label: "Sign in" },
    { id: "create", label: "Create school" },
  ];

  return (
    <div className="flex border-b border-neutral-200">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={hrefFor(tab.id)}
          className={cn(
            "flex-1 px-4 py-3 text-center text-sm font-medium transition-colors",
            activeTab === tab.id
              ? "border-b-2 border-neutral-900 text-neutral-900"
              : "text-neutral-500 hover:text-neutral-700"
          )}
          aria-current={activeTab === tab.id ? "page" : undefined}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
