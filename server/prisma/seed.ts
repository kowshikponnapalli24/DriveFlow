
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/prisma.js";

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error("Admin credentials are missing");
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: process.env.ADMIN_NAME || "Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN"
    }
  });

  const vehicles = [
    {
      make: "Hyundai",
      model: "Creta",
      year: 2025,
      registrationNo: "AP01AB1234",
      fuelType: "PETROL" as const,
      transmission: "AUTOMATIC" as const,
      seats: 5,
      rentPerDay: "2500.00",
      location: "Vijayawada"
    },
    {
      make: "Tata",
      model: "Nexon",
      year: 2025,
      registrationNo: "AP01CD5678",
      fuelType: "ELECTRIC" as const,
      transmission: "AUTOMATIC" as const,
      seats: 5,
      rentPerDay: "2200.00",
      location: "Guntur"
    },
    {
      make: "Maruti Suzuki",
      model: "Swift",
      year: 2024,
      registrationNo: "AP01EF9012",
      fuelType: "PETROL" as const,
      transmission: "MANUAL" as const,
      seats: 5,
      rentPerDay: "1500.00",
      location: "Tenali"
    }
  ];

  for (const vehicle of vehicles) {
    await prisma.vehicle.upsert({
      where: {
        registrationNo: vehicle.registrationNo
      },
      update: {},
      create: vehicle
    });
  }

  console.log("DriveFlow seed completed successfully");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
