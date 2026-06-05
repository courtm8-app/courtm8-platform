"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { slugifyName } from "@/lib/slug";
import { createSchool } from "./actions";

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-semibold text-neutral-900">
        {title}
      </legend>
      {description && (
        <p className="-mt-2 text-xs text-neutral-500">{description}</p>
      )}
      {children}
    </fieldset>
  );
}

export function OnboardForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  function handleNameChange(value: string) {
    if (!slugTouched) {
      setSlug(slugifyName(value));
    }
  }

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    const result = await createSchool(formData);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-8">
      <FormSection
        title="Verify access"
        description="Required to create a new school."
      >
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
      </FormSection>

      <FormSection title="School details">
        <div>
          <label
            htmlFor="name"
            className="text-sm font-medium text-neutral-700"
          >
            School name
          </label>
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="Lincoln High School"
            required
            maxLength={120}
            className="mt-1.5"
            onChange={(event) => handleNameChange(event.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="slug"
            className="text-sm font-medium text-neutral-700"
          >
            URL slug
          </label>
          <Input
            id="slug"
            name="slug"
            type="text"
            placeholder="lincoln-high"
            required
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value.toLowerCase());
            }}
            className="mt-1.5 font-mono text-sm"
          />
          <p className="mt-1.5 text-xs text-neutral-500">
            Used in links: courtm8.app/
            <span className="font-mono">{slug || "your-school"}</span>
          </p>
        </div>
      </FormSection>

      <FormSection title="Branding">
        <div>
          <label
            htmlFor="shortName"
            className="text-sm font-medium text-neutral-700"
          >
            Short name{" "}
            <span className="font-normal text-neutral-500">(optional)</span>
          </label>
          <Input
            id="shortName"
            name="shortName"
            type="text"
            placeholder="Lincoln"
            maxLength={40}
            className="mt-1.5"
          />
        </div>

        <div>
          <label
            htmlFor="primaryColor"
            className="text-sm font-medium text-neutral-700"
          >
            Primary color
          </label>
          <Input
            id="primaryColor"
            name="primaryColor"
            type="text"
            placeholder="#002147"
            defaultValue="#000000"
            className="mt-1.5 font-mono text-sm"
          />
        </div>
      </FormSection>

      <FormSection title="Courts">
        <div>
          <label
            htmlFor="courtCount"
            className="text-sm font-medium text-neutral-700"
          >
            Number of courts
          </label>
          <Input
            id="courtCount"
            name="courtCount"
            type="number"
            min={1}
            max={32}
            defaultValue={4}
            required
            className="mt-1.5"
          />
        </div>
      </FormSection>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading ? "Creating school…" : "Create school"}
      </Button>
    </form>
  );
}
