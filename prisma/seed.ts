import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  // Admin awal
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) throw new Error("Isi ADMIN_EMAIL dan ADMIN_PASSWORD di .env dulu");
  await db.user.upsert({
    where: { email: adminEmail },
    create: {
      name: "Administrator",
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "ADMIN",
    },
    update: {},
  });

  await db.shippingRate.upsert({
    where: { region: "DKI Jakarta" },
    create: { region: "DKI Jakarta", cost: 10000 },
    update: {},
  });

  console.log(`Seed selesai. Login admin: ${adminEmail}`);
  console.log("Isi katalog lewat Admin → Produk (form atau import CSV)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
