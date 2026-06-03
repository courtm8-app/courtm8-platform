import { NextResponse } from "next/server";
import { resolveTenant } from "@/lib/tenant";
import { getCourtForSchool } from "@/lib/courts";

export async function resolveTenantAndCourt(
  schoolSlug: string,
  courtId: string
) {
  try {
    const school = await resolveTenant(schoolSlug);
    const court = await getCourtForSchool(school.id, courtId);

    if (!court) {
      return {
        error: NextResponse.json({ error: "Not found" }, { status: 404 }),
      };
    }

    return { school, court };
  } catch (e) {
    if (e instanceof Error && e.message === "TENANT_NOT_FOUND") {
      return {
        error: NextResponse.json({ error: "Not found" }, { status: 404 }),
      };
    }
    throw e;
  }
}
