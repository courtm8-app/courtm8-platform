"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function loginAdmin(schoolSlug: string, password: string) {
  const adminPassword = process.env.ADMIN_PASSWORD;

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

  redirect(`/admin/${schoolSlug}`);
}

export async function logoutAdmin(schoolSlug: string) {
  const cookieStore = await cookies();
  cookieStore.delete("admin_session");
  redirect(`/admin/${schoolSlug}/login`);
}

export async function logoutAdminAction(formData: FormData) {
  const schoolSlug = formData.get("schoolSlug") as string;
  await logoutAdmin(schoolSlug);
}
