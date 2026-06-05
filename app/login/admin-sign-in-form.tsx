"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginAdmin } from "./actions";

type SchoolOption = {
  slug: string;
  name: string;
};

const MANUAL_SLUG_VALUE = "__manual__";

export function AdminSignInForm({
  schools,
  initialSlug,
}: {
  schools: SchoolOption[];
  initialSlug?: string;
}) {
  const initialInList = schools.some((school) => school.slug === initialSlug);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selection, setSelection] = useState(
    initialSlug
      ? initialInList
        ? initialSlug
        : MANUAL_SLUG_VALUE
      : schools.length > 0
        ? schools[0].slug
        : MANUAL_SLUG_VALUE
  );
  const [manualSlug, setManualSlug] = useState(
    initialSlug && !initialInList ? initialSlug : ""
  );

  const showManualInput =
    selection === MANUAL_SLUG_VALUE || schools.length === 0;

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    const slug =
      selection === MANUAL_SLUG_VALUE
        ? manualSlug.trim().toLowerCase()
        : selection;

    formData.set("slug", slug);

    const result = await loginAdmin(formData);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {schools.length > 0 && (
        <div>
          <label
            htmlFor="school"
            className="text-sm font-medium text-neutral-700"
          >
            School
          </label>
          <select
            id="school"
            value={selection}
            onChange={(event) => setSelection(event.target.value)}
            className="mt-1.5 flex h-12 min-h-[44px] w-full rounded-md border border-neutral-200 bg-white px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
          >
            {schools.map((school) => (
              <option key={school.slug} value={school.slug}>
                {school.name}
              </option>
            ))}
            <option value={MANUAL_SLUG_VALUE}>Other — type slug</option>
          </select>
        </div>
      )}

      {showManualInput && (
        <div>
          <label
            htmlFor="slug"
            className="text-sm font-medium text-neutral-700"
          >
            School slug
          </label>
          <Input
            id="slug"
            type="text"
            placeholder="lincoln-high"
            value={manualSlug}
            onChange={(event) =>
              setManualSlug(event.target.value.toLowerCase())
            }
            required={showManualInput}
            className="mt-1.5 font-mono text-sm"
          />
        </div>
      )}

      <div>
        <label
          htmlFor="password"
          className="text-sm font-medium text-neutral-700"
        >
          Admin password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="Password"
          required
          autoComplete="current-password"
          className="mt-1.5"
        />
      </div>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
