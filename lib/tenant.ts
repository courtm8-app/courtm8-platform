import { prisma } from "@/lib/prisma";

export async function resolveTenant(slug: string) {
  const school = await prisma.school.findUnique({
    where: { slug },
  });

  if (!school) {
    throw new Error("TENANT_NOT_FOUND");
  }

  return school;
}
