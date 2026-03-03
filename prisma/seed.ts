import { PrismaClient, AdminRole } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Admin user
  const passwordHash = await bcrypt.hash("Admin@1234", 12);
  const admin = await prisma.adminUser.upsert({
    where: { email: "admin@lankabites.lk" },
    update: {},
    create: {
      email: "admin@lankabites.lk",
      passwordHash,
      role: AdminRole.admin,
      isActive: true,
    },
  });
  console.log("Admin user:", admin.email);

  // Store settings (single row)
  await prisma.storeSettings.upsert({
    where: { id: "store" },
    update: {},
    create: {
      id: "store",
      storeName: "LankaBites",
      phone: "+94112345678",
      address: "123 Galle Road, Colombo 03",
      isOpen: true,
      deliveryFee: 20000, // 200 LKR in cents
    },
  });

  // Categories
  const rice = await prisma.category.upsert({
    where: { id: "cat-rice" },
    update: {},
    create: { id: "cat-rice", name: "Rice & Curry", sortOrder: 1 },
  });

  const kottu = await prisma.category.upsert({
    where: { id: "cat-kottu" },
    update: {},
    create: { id: "cat-kottu", name: "Kottu", sortOrder: 2 },
  });

  const drinks = await prisma.category.upsert({
    where: { id: "cat-drinks" },
    update: {},
    create: { id: "cat-drinks", name: "Drinks", sortOrder: 3 },
  });

  // Products
  await prisma.product.createMany({
    skipDuplicates: true,
    data: [
      {
        id: "prod-1",
        name: "Chicken Rice & Curry",
        description: "Steamed rice with aromatic chicken curry and three condiments",
        price: 85000, // 850 LKR
        categoryId: rice.id,
        tags: ["popular", "chicken"],
        isVeg: false,
        spicyLevelsAllowed: ["mild", "medium", "hot"],
        isAvailable: true,
      },
      {
        id: "prod-2",
        name: "Dhal Rice (Veg)",
        description: "Steamed rice with dhal curry, papadam and pol sambol",
        price: 65000,
        categoryId: rice.id,
        tags: ["veg", "popular"],
        isVeg: true,
        spicyLevelsAllowed: ["mild", "medium"],
        isAvailable: true,
      },
      {
        id: "prod-3",
        name: "Chicken Kottu",
        description: "Shredded roti stir-fried with egg, vegetables and chicken",
        price: 95000,
        categoryId: kottu.id,
        tags: ["popular", "chicken"],
        isVeg: false,
        spicyLevelsAllowed: ["mild", "medium", "hot", "extra_hot"],
        isAvailable: true,
      },
      {
        id: "prod-4",
        name: "Veg Kottu",
        description: "Shredded roti stir-fried with egg and vegetables",
        price: 75000,
        categoryId: kottu.id,
        tags: ["veg"],
        isVeg: true,
        spicyLevelsAllowed: ["mild", "medium", "hot"],
        isAvailable: true,
      },
      {
        id: "prod-5",
        name: "King Coconut Water",
        description: "Fresh king coconut water",
        price: 25000,
        categoryId: drinks.id,
        tags: ["veg", "cold"],
        isVeg: true,
        spicyLevelsAllowed: [],
        isAvailable: true,
      },
    ],
  });

  // Addons
  await prisma.addon.createMany({
    skipDuplicates: true,
    data: [
      { id: "addon-1", name: "Extra Papadam", price: 5000, isActive: true },
      { id: "addon-2", name: "Pol Sambol", price: 8000, isActive: true },
      { id: "addon-3", name: "Extra Curry", price: 15000, isActive: true },
      { id: "addon-4", name: "Egg", price: 12000, isActive: true },
    ],
  });

  // Sample promo
  await prisma.promoCode.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      type: "percent",
      amount: 10,
      isActive: true,
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
