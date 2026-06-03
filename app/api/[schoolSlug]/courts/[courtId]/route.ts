import { NextResponse } from "next/server";
import { resolveTenantAndCourt } from "@/lib/api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ schoolSlug: string; courtId: string }> }
) {
  const { schoolSlug, courtId } = await params;
  const result = await resolveTenantAndCourt(schoolSlug, courtId);

  if ("error" in result && result.error) {
    return result.error;
  }

  return NextResponse.json(result.court);
}
