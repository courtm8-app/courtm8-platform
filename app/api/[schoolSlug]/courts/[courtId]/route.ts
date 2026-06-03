import { NextResponse } from "next/server";
import { resolveTenantAndCourt } from "@/lib/api";

export async function GET(
  _request: Request,
  { params }: { params: { schoolSlug: string; courtId: string } }
) {
  const result = await resolveTenantAndCourt(
    params.schoolSlug,
    params.courtId
  );

  if ("error" in result && result.error) {
    return result.error;
  }

  return NextResponse.json(result.court);
}
