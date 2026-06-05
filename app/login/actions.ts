"use server";

import { Prisma } from "@prisma/client";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isValidSlug } from "@/lib/slug";
import { resolveTenant } from "@/lib/tenant";

const MAX_SCHOOL_NAME_LENGTH = 120;
const MAX_SHORT_NAME_LENGTH = 40;
const MIN_COURTS = 1;
const MAX_COURTS = 32;
const DEFAULT_PRIMARY_COLOR = "#000000";

const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function normalizePrimaryColor(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return DEFAULT_PRIMARY_COLOR;
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  return withHash;
}

function isValidPrimaryColor(value: string): boolean {
  return HEX_COLOR_PATTERN.test(value);
}

export async function loginAdmin(formData: FormData) {
  const adminPassword = process.env.ADMIN_PASSWORD;
  const password = (formData.get("password") as string) ?? "";
  const slug = ((formData.get("slug") as string) ?? "").trim().toLowerCase();

  if (!slug) {
    return { error: "School is required" };
  }

  try {
    await resolveTenant(slug);
  } catch (error) {
    if (error instanceof Error && error.message === "TENANT_NOT_FOUND") {
      return { error: "School not found" };
    }
    throw error;
  }

  if (!adminPassword || password !== adminPassword) {
    return { error: "Incorrect password" };
  }

  const cookieStore = await cookies();
  cookieStore.set("admin_session", adminPassword, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect(`/admin/${slug}`);
}

export async function createSchool(formData: FormData) {
  const adminPassword = process.env.ADMIN_PASSWORD;
  const password = (formData.get("password") as string) ?? "";

  if (!adminPassword || password !== adminPassword) {
    return { error: "Incorrect password" };
  }

  const name = ((formData.get("name") as string) ?? "").trim();
  const slug = ((formData.get("slug") as string) ?? "").trim().toLowerCase();
  const shortName = ((formData.get("shortName") as string) ?? "").trim();
  const primaryColor = normalizePrimaryColor(
    (formData.get("primaryColor") as string) ?? ""
  );
  const courtCountRaw = (formData.get("courtCount") as string) ?? "";
  const courtCount = Number.parseInt(courtCountRaw, 10);

  if (!name) {
    return { error: "School name is required" };
  }

  if (name.length > MAX_SCHOOL_NAME_LENGTH) {
    return {
      error: `School name must be ${MAX_SCHOOL_NAME_LENGTH} characters or fewer`,
    };
  }

  if (!slug) {
    return { error: "URL slug is required" };
  }

  if (!isValidSlug(slug)) {
    return {
      error: "URL slug must be 3–48 lowercase letters, numbers, and hyphens",
    };
  }

  if (shortName.length > MAX_SHORT_NAME_LENGTH) {
    return {
      error: `Short name must be ${MAX_SHORT_NAME_LENGTH} characters or fewer`,
    };
  }

  if (!isValidPrimaryColor(primaryColor)) {
    return { error: "Primary color must be a valid hex value (e.g. #002147)" };
  }

  if (
    !Number.isInteger(courtCount) ||
    courtCount < MIN_COURTS ||
    courtCount > MAX_COURTS
  ) {
    return {
      error: `Number of courts must be between ${MIN_COURTS} and ${MAX_COURTS}`,
    };
  }

  const theme: Record<string, string> = {
    primaryColor,
    schoolFullName: name,
  };

  if (shortName) {
    theme.shortName = shortName;
  }

  try {
    await prisma.$transaction(async (tx) => {
      const school = await tx.school.create({
        data: {
          name,
          slug,
          theme,
        },
      });

      await tx.court.createMany({
        data: Array.from({ length: courtCount }, (_, index) => ({
          schoolId: school.id,
          name: `Court ${index + 1}`,
          status: "free",
        })),
      });
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { error: "That slug is already taken" };
    }
    throw error;
  }

  const cookieStore = await cookies();
  cookieStore.set("admin_session", adminPassword, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect(`/admin/${slug}`);
}
