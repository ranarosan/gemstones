import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const UNSPLASH = (id: string) =>
  `https://images.unsplash.com/${id}?w=1600&q=90&auto=format&fit=crop`;

const categories = [
  {
    name: "Sapphire",
    slug: "sapphire",
    description: "Lustrous blue sapphires — symbols of wisdom and royalty.",
    image: "/gemstones/Sapphire.jpeg",
    order: 1,
  },
  {
    name: "Ruby",
    slug: "ruby",
    description: "Vivid red rubies — the king of gemstones.",
    image: UNSPLASH("photo-1551122089-4e3e72477432"),
    order: 2,
  },
  {
    name: "Emerald",
    slug: "emerald",
    description: "Brilliant green emeralds — gem of harmony and renewal.",
    image: "/gemstones/4.jpeg",
    order: 3,
  },
  {
    name: "Aquamarine",
    slug: "aquamarine",
    description: "Tranquil sky-blue aquamarines — gem of clarity and calm.",
    image: "/gemstones/Aquamarine.jpeg",
    order: 4,
  },
  {
    name: "Hessonite Garnet",
    slug: "hessonite",
    description: "Warm cinnamon-red hessonite garnets — fiery and luminous.",
    image: "/gemstones/3.jpeg",
    order: 5,
  },
  {
    name: "Iolite",
    slug: "iolite",
    description: "Deep violet-blue iolite — a stone of vision and journey.",
    image: "/gemstones/iolite.jpeg",
    order: 6,
  },
  {
    name: "Amethyst",
    slug: "amethyst",
    description: "Royal purple amethyst — gemstone of serenity.",
    image: UNSPLASH("photo-1518544866330-95a2bec01ab8"),
    order: 7,
  },
  {
    name: "Topaz",
    slug: "topaz",
    description: "Brilliant golden and blue topaz — radiant and rare.",
    image: UNSPLASH("photo-1610375461246-83df859d849d"),
    order: 8,
  },
];

const products = [
  // ── Sapphire ─────────────────────────────────────────────
  {
    name: "Ceylon Blue Sapphire",
    slug: "ceylon-blue-sapphire",
    description:
      "A vivid Ceylon blue sapphire with exceptional clarity. Hand-cut to maximise brilliance and saturation. Untreated, certified natural origin.",
    price: 1299,
    comparePrice: 1599,
    images: ["/gemstones/Sapphire.jpeg"],
    category: "Sapphire",
    stock: 6,
    weight: "1.85ct",
    material: "Natural Sapphire",
    gemstone: "Blue Sapphire",
    carat: "1.85ct",
    sku: "GS-S-001",
    featured: true,
  },
  {
    name: "Royal Blue Sapphire Trio",
    slug: "royal-blue-sapphire-trio",
    description:
      "A trio of finely matched royal blue sapphires alongside a clear aquamarine accent. Ideal for a bespoke ring or pendant set.",
    price: 2499,
    images: ["/gemstones/Sapphire.jpeg", "/gemstones/Sapphire-1.jpeg"],
    category: "Sapphire",
    stock: 3,
    weight: "3.20ct total",
    material: "Natural Sapphire",
    gemstone: "Blue Sapphire",
    carat: "3.20ct total",
    sku: "GS-S-002",
    featured: true,
  },
  {
    name: "Midnight Sapphire",
    slug: "midnight-sapphire",
    description:
      "A deep, velvety midnight-blue sapphire. Step-cut for a refined, classic look.",
    price: 899,
    images: ["/gemstones/Sapphire-1.jpeg"],
    category: "Sapphire",
    stock: 5,
    weight: "1.10ct",
    material: "Natural Sapphire",
    gemstone: "Blue Sapphire",
    carat: "1.10ct",
    sku: "GS-S-003",
    featured: false,
  },
  {
    name: "Cornflower Blue Sapphire",
    slug: "cornflower-blue-sapphire",
    description:
      "A radiant cornflower-blue sapphire prized for its even saturation and bright crystal.",
    price: 1799,
    images: [UNSPLASH("photo-1615655406736-b37c4fabf923")],
    category: "Sapphire",
    stock: 4,
    weight: "2.15ct",
    material: "Natural Sapphire",
    gemstone: "Blue Sapphire",
    carat: "2.15ct",
    sku: "GS-S-004",
    featured: false,
  },

  // ── Ruby ─────────────────────────────────────────────────
  {
    name: "Burmese Pigeon Blood Ruby",
    slug: "burmese-pigeon-blood-ruby",
    description:
      "An exceptional Burmese ruby exhibiting the coveted pigeon-blood red hue. Brilliant cushion cut.",
    price: 4299,
    comparePrice: 4999,
    images: [UNSPLASH("photo-1551122089-4e3e72477432")],
    category: "Ruby",
    stock: 2,
    weight: "1.55ct",
    material: "Natural Ruby",
    gemstone: "Ruby",
    carat: "1.55ct",
    sku: "GS-RB-001",
    featured: true,
  },
  {
    name: "Mozambique Ruby",
    slug: "mozambique-ruby",
    description:
      "Rich crimson Mozambique ruby with vivid colour and excellent transparency.",
    price: 1999,
    images: [UNSPLASH("photo-1612207591820-aa9651a89c2b")],
    category: "Ruby",
    stock: 4,
    weight: "1.20ct",
    material: "Natural Ruby",
    gemstone: "Ruby",
    carat: "1.20ct",
    sku: "GS-RB-002",
    featured: false,
  },
  {
    name: "Star Ruby Cabochon",
    slug: "star-ruby-cabochon",
    description:
      "A natural star ruby exhibiting a sharp six-rayed asterism under direct light.",
    price: 2499,
    images: [UNSPLASH("photo-1606293767311-0c70d0a7bbf3")],
    category: "Ruby",
    stock: 3,
    weight: "3.40ct",
    material: "Natural Ruby",
    gemstone: "Star Ruby",
    carat: "3.40ct",
    sku: "GS-RB-003",
    featured: true,
  },

  // ── Emerald ──────────────────────────────────────────────
  {
    name: "Green Tourmaline Pair",
    slug: "green-tourmaline-pair",
    description:
      "A perfectly matched pair of green tourmalines — ideal for earrings or accent stones.",
    price: 1199,
    images: ["/gemstones/4.jpeg"],
    category: "Emerald",
    stock: 5,
    weight: "1.85ct total",
    material: "Natural Tourmaline",
    gemstone: "Green Tourmaline",
    carat: "1.85ct total",
    sku: "GS-E-001",
    featured: true,
  },
  {
    name: "Colombian Emerald",
    slug: "colombian-emerald",
    description:
      "A finely cut Colombian emerald with the famed soft-green saturation. Minor inclusions typical of natural origin.",
    price: 3299,
    comparePrice: 3899,
    images: [UNSPLASH("photo-1602173574767-37ac01994b2a")],
    category: "Emerald",
    stock: 2,
    weight: "1.65ct",
    material: "Natural Emerald",
    gemstone: "Emerald",
    carat: "1.65ct",
    sku: "GS-E-002",
    featured: true,
  },
  {
    name: "Zambian Emerald",
    slug: "zambian-emerald",
    description:
      "A vibrant Zambian emerald with crisp green colour and superb clarity.",
    price: 2199,
    images: [UNSPLASH("photo-1612528443702-f6741f70a049")],
    category: "Emerald",
    stock: 4,
    weight: "1.40ct",
    material: "Natural Emerald",
    gemstone: "Emerald",
    carat: "1.40ct",
    sku: "GS-E-003",
    featured: false,
  },

  // ── Aquamarine ───────────────────────────────────────────
  {
    name: "Santa Maria Aquamarine",
    slug: "santa-maria-aquamarine",
    description:
      "A luminous Santa Maria aquamarine with vivid sky-blue colour and crystal-clear transparency.",
    price: 1499,
    comparePrice: 1799,
    images: ["/gemstones/Aquamarine.jpeg"],
    category: "Aquamarine",
    stock: 6,
    weight: "2.40ct",
    material: "Natural Beryl",
    gemstone: "Aquamarine",
    carat: "2.40ct",
    sku: "GS-A-001",
    featured: true,
  },
  {
    name: "Aquamarine Emerald-Cut",
    slug: "aquamarine-emerald-cut",
    description:
      "A clean emerald-cut aquamarine showcasing exceptional clarity and step-cut brilliance.",
    price: 2199,
    images: [UNSPLASH("photo-1576073719676-aa95576db207")],
    category: "Aquamarine",
    stock: 3,
    weight: "3.10ct",
    material: "Natural Beryl",
    gemstone: "Aquamarine",
    carat: "3.10ct",
    sku: "GS-A-002",
    featured: false,
  },

  // ── Hessonite ────────────────────────────────────────────
  {
    name: "Hessonite Garnet (Gomed)",
    slug: "hessonite-garnet-gomed",
    description:
      "A fiery cinnamon-red hessonite garnet with strong brilliance. Treasured in Vedic astrology as Gomed.",
    price: 599,
    images: ["/gemstones/1.jpeg", "/gemstones/3.jpeg"],
    category: "Hessonite Garnet",
    stock: 8,
    weight: "2.85ct",
    material: "Natural Hessonite",
    gemstone: "Hessonite Garnet",
    carat: "2.85ct",
    sku: "GS-H-001",
    featured: true,
  },
  {
    name: "Carved Hessonite Cabochon",
    slug: "carved-hessonite-cabochon",
    description:
      "A hand-carved hessonite garnet featuring a traditional Ganesha motif. A devotional collector's piece.",
    price: 999,
    images: ["/gemstones/2.jpeg"],
    category: "Hessonite Garnet",
    stock: 1,
    weight: "5.20ct",
    material: "Natural Hessonite",
    gemstone: "Hessonite Garnet",
    carat: "5.20ct",
    sku: "GS-H-002",
    featured: true,
  },
  {
    name: "Cushion Hessonite",
    slug: "cushion-hessonite",
    description:
      "A bright cushion-cut hessonite with the warm honey-orange characteristic of fine Sri Lankan stones.",
    price: 749,
    images: [UNSPLASH("photo-1605100804763-247f67b3557e")],
    category: "Hessonite Garnet",
    stock: 5,
    weight: "3.40ct",
    material: "Natural Hessonite",
    gemstone: "Hessonite Garnet",
    carat: "3.40ct",
    sku: "GS-H-003",
    featured: false,
  },

  // ── Iolite ───────────────────────────────────────────────
  {
    name: "Iolite Collection Lot",
    slug: "iolite-collection-lot",
    description:
      "A curated lot of seventeen natural iolites in various cuts — pear, oval, emerald and marquise. Ideal for designers.",
    price: 1299,
    images: ["/gemstones/iolite.jpeg"],
    category: "Iolite",
    stock: 2,
    weight: "11.40ct total",
    material: "Natural Iolite",
    gemstone: "Iolite",
    carat: "11.40ct total",
    sku: "GS-I-001",
    featured: true,
  },
  {
    name: "Tanzanian Iolite Solitaire",
    slug: "tanzanian-iolite-solitaire",
    description:
      "A single, deep violet-blue iolite from Tanzania. Strong pleochroism between blue and violet.",
    price: 549,
    images: [UNSPLASH("photo-1620336655055-bd8edaa1d1c1")],
    category: "Iolite",
    stock: 6,
    weight: "1.90ct",
    material: "Natural Iolite",
    gemstone: "Iolite",
    carat: "1.90ct",
    sku: "GS-I-002",
    featured: false,
  },

  // ── Amethyst ─────────────────────────────────────────────
  {
    name: "Uruguayan Royal Amethyst",
    slug: "uruguayan-royal-amethyst",
    description:
      "A deep purple amethyst from Uruguay's most prized mines, with rich saturation and silky lustre.",
    price: 449,
    comparePrice: 549,
    images: [UNSPLASH("photo-1518544866330-95a2bec01ab8")],
    category: "Amethyst",
    stock: 10,
    weight: "4.20ct",
    material: "Natural Quartz",
    gemstone: "Amethyst",
    carat: "4.20ct",
    sku: "GS-AM-001",
    featured: true,
  },
  {
    name: "Rose de France Amethyst",
    slug: "rose-de-france-amethyst",
    description:
      "A soft lilac amethyst with exceptional clarity, perfect for delicate jewellery designs.",
    price: 299,
    images: [UNSPLASH("photo-1602173574767-37ac01994b2a")],
    category: "Amethyst",
    stock: 12,
    weight: "3.60ct",
    material: "Natural Quartz",
    gemstone: "Amethyst",
    carat: "3.60ct",
    sku: "GS-AM-002",
    featured: false,
  },

  // ── Topaz ────────────────────────────────────────────────
  {
    name: "Imperial Topaz",
    slug: "imperial-topaz",
    description:
      "A glowing imperial topaz from Brazil with the prized peach-pink colouring.",
    price: 1899,
    images: [UNSPLASH("photo-1610375461246-83df859d849d")],
    category: "Topaz",
    stock: 3,
    weight: "2.20ct",
    material: "Natural Topaz",
    gemstone: "Imperial Topaz",
    carat: "2.20ct",
    sku: "GS-T-001",
    featured: true,
  },
  {
    name: "London Blue Topaz",
    slug: "london-blue-topaz",
    description:
      "A deep, inky London-blue topaz cut for maximum brilliance.",
    price: 399,
    images: [UNSPLASH("photo-1611591437281-460bfbe1220a")],
    category: "Topaz",
    stock: 9,
    weight: "5.10ct",
    material: "Natural Topaz",
    gemstone: "Blue Topaz",
    carat: "5.10ct",
    sku: "GS-T-002",
    featured: false,
  },
];

async function main() {
  console.log("🌱 Seeding database…");

  // Clear stale jewelry/watch data so the catalog is gemstones-only.
  await prisma.cartItem.deleteMany({});
  await prisma.wishlist.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});

  const adminPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@gemstones.com" },
    update: { password: adminPassword, role: Role.ADMIN, name: "GemStones Admin" },
    create: {
      email: "admin@gemstones.com",
      name: "GemStones Admin",
      password: adminPassword,
      role: Role.ADMIN,
      emailVerified: new Date(),
    },
  });
  console.log("✅ Admin: admin@gemstones.com / admin123");

  const userPassword = await bcrypt.hash("password123", 10);
  await prisma.user.upsert({
    where: { email: "user@gemstones.com" },
    update: { password: userPassword },
    create: {
      email: "user@gemstones.com",
      name: "Demo Customer",
      password: userPassword,
      role: Role.USER,
      emailVerified: new Date(),
    },
  });
  console.log("✅ User: user@gemstones.com / password123");

  const categoryMap: Record<string, string> = {};
  for (const c of categories) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
    categoryMap[c.name] = cat.id;
  }
  console.log(`✅ ${categories.length} gemstone categories seeded`);

  for (const p of products) {
    const { category, ...rest } = p;
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: { ...rest, sizes: [], categoryId: categoryMap[category] },
      create: { ...rest, sizes: [], categoryId: categoryMap[category] },
    });
  }
  console.log(`✅ ${products.length} gemstone products seeded`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
