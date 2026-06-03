import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.checkin.deleteMany();
  await prisma.court.deleteMany();
  await prisma.school.deleteMany();

  const north = await prisma.school.create({
    data: {
      name: "Demo North High School",
      slug: "demo-north-high",
      theme: {
        primaryColor: "#000000",
        schoolFullName: "Demo North High School",
        shortName: "North",
      },
    },
  });

  const south = await prisma.school.create({
    data: {
      name: "Demo South High School",
      slug: "demo-south-high",
      theme: {
        primaryColor: "#002147",
        schoolFullName: "Demo South High School",
        shortName: "South",
      },
    },
  });

  for (let i = 1; i <= 4; i++) {
    await prisma.court.create({
      data: {
        schoolId: north.id,
        name: `Court ${i}`,
        status: "free",
      },
    });
  }

  for (let i = 1; i <= 8; i++) {
    await prisma.court.create({
      data: {
        schoolId: south.id,
        name: `Court ${i}`,
        status: "free",
      },
    });
  }

  console.log("Seed complete: 2 schools, 12 courts");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
