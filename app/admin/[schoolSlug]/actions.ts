"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function logoutAdmin(schoolSlug: string) {
  const cookieStore = await cookies();
  cookieStore.delete("admin_session");
  redirect(`/login?slug=${encodeURIComponent(schoolSlug)}`);
}

export async function logoutAdminAction(formData: FormData) {
  const schoolSlug = formData.get("schoolSlug") as string;
  await logoutAdmin(schoolSlug);
}
