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

  if (court.status !== "free") {
    return NextResponse.json(
      { error: "Court is not available" },
      { status: 409 }
    );
  }

  const body = await request.json();
  const checkerName =
    typeof body.checkerName === "string" ? body.checkerName.trim() : "";

  if (!checkerName) {
    return NextResponse.json(
      { error: "checkerName is required" },
      { status: 400 }
    );
  }

  const checkin = await prisma.$transaction(async (tx) => {
    const created = await tx.checkin.create({
      data: {
        courtId: court.id,
        checkerName,
      },
    });

    await tx.court.update({
      where: { id: court.id },
      data: { status: "occupied" },
    });

    return created;
  });

  return NextResponse.json(checkin, { status: 201 });
}
