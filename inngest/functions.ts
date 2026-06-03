import { inngest } from "@/inngest/client";
import { prisma } from "@/lib/prisma";

export const autoExpireCheckins = inngest.createFunction(
  { id: "auto-expire-checkins" },
  { cron: "*/15 * * * *" },
  async () => {
    const cutoff = new Date(Date.now() - 90 * 60 * 1000);

    const staleCheckins = await prisma.checkin.findMany({
      where: {
        checkoutTime: null,
        checkinTime: { lt: cutoff },
      },
      include: { court: true },
    });

    let released = 0;

    for (const checkin of staleCheckins) {
      await prisma.$transaction([
        prisma.checkin.update({
          where: { id: checkin.id },
          data: {
            checkoutTime: new Date(),
            autoExpired: true,
          },
        }),
        prisma.court.update({
          where: { id: checkin.courtId },
          data: { status: "free" },
        }),
      ]);
      released++;
    }

    console.log(`Auto-expiry: released ${released} court(s)`);

    return { released };
  }
);

export const inngestFunctions = [autoExpireCheckins];
