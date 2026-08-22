const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const residentPassword = await bcrypt.hash("Resident@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@society.local" },
    update: {},
    create: {
      name: "Society Admin",
      email: "admin@society.local",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });

  const resident = await prisma.user.upsert({
    where: { email: "resident@society.local" },
    update: {},
    create: {
      name: "Asha Verma",
      email: "resident@society.local",
      passwordHash: residentPassword,
      role: "RESIDENT",
      flatNumber: "B-204",
    },
  });

  await prisma.setting.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, overdueThresholdDays: 3 },
  });

  const existingComplaints = await prisma.complaint.count();
  if (existingComplaints === 0) {
    const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);

    await prisma.complaint.create({
      data: {
        residentId: resident.id,
        category: "PLUMBING",
        description: "Kitchen sink has been leaking continuously for two days.",
        status: "OPEN",
        priority: "HIGH",
        createdAt: fiveDaysAgo,
        history: {
          create: {
            toStatus: "OPEN",
            note: "Complaint raised",
            actorId: resident.id,
            createdAt: fiveDaysAgo,
          },
        },
      },
    });

    await prisma.complaint.create({
      data: {
        residentId: resident.id,
        category: "ELECTRICAL",
        description: "Common area light on the 2nd floor corridor is flickering.",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        history: {
          create: [
            { toStatus: "OPEN", note: "Complaint raised", actorId: resident.id },
            { fromStatus: "OPEN", toStatus: "IN_PROGRESS", note: "Electrician scheduled", actorId: admin.id },
          ],
        },
      },
    });

    await prisma.complaint.create({
      data: {
        residentId: resident.id,
        category: "CLEANING",
        description: "Garbage was not collected from the ground floor bin room.",
        status: "RESOLVED",
        priority: "LOW",
        resolvedAt: new Date(),
        history: {
          create: [
            { toStatus: "OPEN", note: "Complaint raised", actorId: resident.id },
            { fromStatus: "OPEN", toStatus: "IN_PROGRESS", note: "Housekeeping notified", actorId: admin.id },
            { fromStatus: "IN_PROGRESS", toStatus: "RESOLVED", note: "Cleared and bin room sanitized", actorId: admin.id },
          ],
        },
      },
    });
  }

  const existingNotices = await prisma.notice.count();
  if (existingNotices === 0) {
    await prisma.notice.create({
      data: {
        title: "Water Supply Maintenance on Saturday",
        content: "Water supply will be shut off from 10 AM to 2 PM for tank cleaning.",
        isImportant: true,
        postedById: admin.id,
      },
    });
    await prisma.notice.create({
      data: {
        title: "Society Annual Day Celebration",
        content: "Join us in the clubhouse this Sunday at 6 PM for the annual day celebration.",
        isImportant: false,
        postedById: admin.id,
      },
    });
  }

  console.log("Seed complete.");
  console.log("Admin login:    admin@society.local / Admin@123");
  console.log("Resident login: resident@society.local / Resident@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
