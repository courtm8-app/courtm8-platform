import { NextResponse } from "next/server";
import { resolveTenantAndCourt } from "@/lib/api";
import { prisma } from "@/lib/prisma";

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
  const checkinId =
    typeof body.checkinId === "string" ? body.checkinId : null;

  if (!checkinId) {
    return NextResponse.json(
      { error: "checkinId is required" },
      { status: 400 }
    );
  }

  const checkin = await prisma.checkin.findFirst({
    where: {
      id: checkinId,
      courtId: court.id,
      checkoutTime: null,
    },
  });

  if (!checkin) {
    return NextResponse.json({ error: "Checkin not found" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.checkin.update({
      where: { id: checkin.id },
      data: {
        checkoutTime: new Date(),
        autoExpired: false,
      },
    }),
    prisma.court.update({
      where: { id: court.id },
      data: { status: "free" },
    }),
  ]);

  return NextResponse.json({ success: true });
}
