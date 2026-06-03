import { prisma } from "@/lib/prisma";

export async function getCourtForSchool(schoolId: string, courtId: string) {
  return prisma.court.findFirst({
    where: {
      id: courtId,
      schoolId,
    },
  });
}
