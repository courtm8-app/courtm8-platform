import { NextResponse } from "next/server";
import { resolveTenantAndCourt } from "@/lib/api";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = ["free", "occupied", "reserved"] as const;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ schoolSlug: string; courtId: string }> }
) {
  const { schoolSlug, courtId } = await params;
  const result = await resolveTenantAndCourt(schoolSlug, courtId);

  if ("error" in result && result.error) {
    return result.error;
  }

  const { court } = result;
  const body = await request.json();
  const status = typeof body.status === "string" ? body.status : "";

  if (!VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const updated = await prisma.court.update({
    where: { id: court.id },
    data: { status },
  });

  return NextResponse.json(updated);
}
