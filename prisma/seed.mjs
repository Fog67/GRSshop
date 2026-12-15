import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import bcrypt from "bcryptjs";

if (fs.existsSync(".env")) process.loadEnvFile(".env");

const db = new PrismaClient();

const brands = [
  ["Acne Studios", "acne-studios"],
  ["Carhartt WIP", "carhartt-wip"],
  ["Maison Margiela", "maison-margiela"],
  ["Nike", "nike"],
  ["New Balance", "new-balance"],
  ["Rick Owens", "rick-owens"],
  ["Stüssy", "stussy"],
  ["Vivienne Westwood", "vivienne-westwood"],
];

const categoryTree = [
  ["Одежда", "clothing", ["Трикотаж", "knitwear"], ["Футболки", "tshirts"], ["Куртки", "jackets"], ["Пальто", "coats"], ["Брюки", "pants"]],
  ["Обувь", "footwear", ["Кроссовки", "sneakers"], ["Ботинки", "boots"], ["Туфли", "heels"]],
  ["Сумки", "bags", ["Через плечо", "shoulder-bags"], ["Тоут", "totes"]],
  ["Аксессуары", "accessories", ["Очки", "sunglasses"], ["Украшения", "jewelry"], ["Часы", "watches"]],
];

const sellers = [
  ["seed-seller-01", "alex@grs.test", "Алексей", "Archive Moscow", "Селекция дизайнерской одежды и обуви.", "4.90"],
  ["seed-seller-02", "maria@grs.test", "Мария", "Mira Select", "Винтажные сумки и аксессуары из личной коллекции.", "4.80"],
  ["seed-seller-03", "nikita@grs.test", "Никита", "North Wardrobe", "Уличная мода и редкие релизы.", "4.70"],
];

const testAccounts = [
  ["seed-admin", "admin@grs.test", "Администратор", process.env.SEED_ADMIN_PASSWORD],
  ["seed-user", "user@grs.test", "Тестовый пользователь", process.env.SEED_USER_PASSWORD],
];

const listings = [
  { id: "seed-listing-01", seller: 0, brand: "acne-studios", category: "knitwear", title: "Свитер из мягкой шерсти", description: "Свитер Acne Studios с аккуратным круглым вырезом. Мягкая шерсть, спокойный молочный оттенок и расслабленная посадка. Подходит для повседневного гардероба.", gender: "UNISEX", size: "M", color: "Молочный", material: "Шерсть", condition: "EXCELLENT", style: "CASUAL", authenticity: "ORIGINAL", price: "18900", image: "sweater" },
  { id: "seed-listing-02", seller: 2, brand: "stussy", category: "tshirts", title: "Футболка Stüssy с логотипом", description: "Реплика базовой футболки Stüssy из плотного хлопка с фирменным логотипом. Новая, с бирками. Хорошо сочетается с денимом и свободными брюками.", gender: "UNISEX", size: "M", color: "Белый", material: "Хлопок", condition: "NEW", style: "NEFOR", authenticity: "REPLICA", price: "7900", image: "tshirt" },
  { id: "seed-listing-03", seller: 2, brand: "carhartt-wip", category: "jackets", title: "Куртка Carhartt WIP Detroit", description: "Плотная рабочая куртка Carhartt WIP с контрастным воротником. Винтажный характер, ровная фурнитура и комфортный свободный крой.", gender: "MEN", size: "L", color: "Чёрный", material: "Хлопковый канвас", condition: "GOOD", style: "NEFOR", authenticity: "ORIGINAL", price: "16900", image: "leather-jacket" },
  { id: "seed-listing-04", seller: 0, brand: "maison-margiela", category: "coats", title: "Прямое шерстяное пальто", description: "Минималистичное пальто Maison Margiela прямого силуэта. Мягкая шерсть, скрытая застёжка и аккуратная внутренняя отделка.", gender: "WOMEN", size: "S", color: "Бежевый", material: "Шерсть", condition: "EXCELLENT", style: "CASUAL", authenticity: "ORIGINAL", price: "45900", image: "coat" },
  { id: "seed-listing-05", seller: 1, brand: "nike", category: "sneakers", title: "Кроссовки Nike Free RN Flyknit", description: "Лёгкие кроссовки Nike с гибкой подошвой и текстильным верхом Flyknit. Яркий красный цвет, следы носки видны только на подошве.", gender: "UNISEX", size: "42", color: "Красный", material: "Текстиль", condition: "GOOD", style: "CASUAL", authenticity: "ORIGINAL", price: "9900", image: "nike" },
  { id: "seed-listing-06", seller: 2, brand: "new-balance", category: "sneakers", title: "Кроссовки New Balance 990v5", description: "Классические New Balance 990v5 в серой расцветке. Комбинация замши и сетки, амортизирующая подошва. Состояние близко к новому.", gender: "MEN", size: "43", color: "Серый", material: "Замша и текстиль", condition: "EXCELLENT", style: "CASUAL", authenticity: "ORIGINAL", price: "14900", image: "new-balance" },
  { id: "seed-listing-07", seller: 2, brand: "rick-owens", category: "sneakers", title: "Высокие кроссовки Geobasket", description: "Реплика Rick Owens Geobasket из чёрной кожи с контрастной подошвой. Выразительный силуэт, длинный язык и фирменная шнуровка.", gender: "MEN", size: "43", color: "Чёрный", material: "Натуральная кожа", condition: "GOOD", style: "OPIUM", authenticity: "REPLICA", price: "58900", image: "rick-owens" },
  { id: "seed-listing-08", seller: 1, brand: "vivienne-westwood", category: "shoulder-bags", title: "Сумка с фирменной фурнитурой", description: "Структурированная сумка Vivienne Westwood с верхней ручкой и съёмным ремнём. Гладкая кожа, серебристая фурнитура, внутренний карман.", gender: "WOMEN", size: "ONE SIZE", color: "Коралловый", material: "Натуральная кожа", condition: "EXCELLENT", style: "NEFOR", authenticity: "ORIGINAL", price: "31900", image: "bag-black" },
  { id: "seed-listing-09", seller: 1, brand: "maison-margiela", category: "shoulder-bags", title: "Кожаная сумка через плечо", description: "Компактная сумка Maison Margiela из фактурной кожи. Регулируемый ремень, клапан и вместительное основное отделение.", gender: "WOMEN", size: "ONE SIZE", color: "Коричневый", material: "Натуральная кожа", condition: "GOOD", style: "CASUAL", authenticity: "ORIGINAL", price: "27900", image: "bag-brown" },
  { id: "seed-listing-10", seller: 0, brand: "rick-owens", category: "sunglasses", title: "Очки с массивной оправой", description: "Реплика солнцезащитных очков Rick Owens с массивной геометричной оправой. Тёмные линзы, футляр в комплекте. Новые, без следов носки.", gender: "UNISEX", size: "ONE SIZE", color: "Чёрный", material: "Ацетат", condition: "NEW", style: "OPIUM", authenticity: "REPLICA", price: "21900", image: "sunglasses" },
  { id: "seed-listing-11", seller: 1, brand: "vivienne-westwood", category: "jewelry", title: "Ожерелье с подвеской Orb", description: "Узнаваемое ожерелье Vivienne Westwood с подвеской Orb. Регулируемая цепочка, аккуратное покрытие и фирменная коробка.", gender: "WOMEN", size: "ONE SIZE", color: "Серебристый", material: "Ювелирный сплав", condition: "EXCELLENT", style: "OPIUM", authenticity: "ORIGINAL", price: "17900", image: "necklace" },
  { id: "seed-listing-12", seller: 0, brand: "maison-margiela", category: "watches", title: "Минималистичные наручные часы", description: "Лаконичные часы Maison Margiela со стальным корпусом и кожаным ремешком. Спокойный циферблат без лишних деталей, полный комплект.", gender: "UNISEX", size: "ONE SIZE", color: "Серебристый", material: "Сталь и кожа", condition: "GOOD", style: "OPIUM", authenticity: "ORIGINAL", price: "34900", image: "watch" },
];

async function main() {
  if (testAccounts.some(([, , , password]) => !password)) {
    throw new Error("Set SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD in .env before seeding");
  }
  for (const code of ["SELLER", "MODERATOR", "WAREHOUSE_STAFF", "ADMIN"]) {
    await db.role.upsert({ where: { code }, update: {}, create: { code } });
  }

  for (const [id, email, name, password] of testAccounts) {
    await db.user.upsert({
      where: { id },
      update: { name },
      create: { id, email, name, passwordHash: await bcrypt.hash(password, 12) },
    });
  }
  const adminRole = await db.role.findUniqueOrThrow({ where: { code: "ADMIN" } });
  await db.userRole.upsert({
    where: { userId_roleId: { userId: "seed-admin", roleId: adminRole.id } },
    update: {},
    create: { userId: "seed-admin", roleId: adminRole.id },
  });

  const brandIds = new Map();
  for (const [name, slug] of brands) {
    const brand = await db.brand.upsert({ where: { slug }, update: { name, isActive: true }, create: { name, slug } });
    brandIds.set(slug, brand.id);
  }

  const categoryIds = new Map();
  for (const [name, slug, ...children] of categoryTree) {
    const parent = await db.category.upsert({ where: { slug }, update: { name, parentId: null, isActive: true }, create: { name, slug } });
    categoryIds.set(slug, parent.id);
    for (const [childName, childSlug] of children) {
      const child = await db.category.upsert({ where: { slug: childSlug }, update: { name: childName, parentId: parent.id, isActive: true }, create: { name: childName, slug: childSlug, parentId: parent.id } });
      categoryIds.set(childSlug, child.id);
    }
  }

  const sellerIds = [];
  for (const [id, email, name, shopName, description, rating] of sellers) {
    const seller = await db.user.upsert({ where: { id }, update: { email, name, isBlocked: false }, create: { id, email, name } });
    await db.sellerProfile.upsert({ where: { userId: seller.id }, update: { shopName, description, rating }, create: { userId: seller.id, shopName, description, rating, isVerified: true } });
    const sellerRole = await db.role.findUniqueOrThrow({ where: { code: "SELLER" } });
    await db.userRole.upsert({
      where: { userId_roleId: { userId: seller.id, roleId: sellerRole.id } },
      update: {},
      create: { userId: seller.id, roleId: sellerRole.id },
    });
    sellerIds.push(seller.id);
  }

  const now = Date.now();
  for (const [index, item] of listings.entries()) {
    const publishedAt = new Date(now - index * 86_400_000);
    const data = {
      sellerId: sellerIds[item.seller],
      title: item.title,
      description: item.description,
      brandId: brandIds.get(item.brand),
      categoryId: categoryIds.get(item.category),
      gender: item.gender,
      size: item.size,
      color: item.color,
      material: item.material,
      condition: item.condition,
      style: item.style,
      authenticity: item.authenticity,
      price: item.price,
      status: "PUBLISHED",
      publishedAt,
      createdAt: publishedAt,
    };
    const listing = await db.listing.upsert({ where: { id: item.id }, update: data, create: { id: item.id, ...data } });
    await db.listingImage.deleteMany({ where: { listingId: listing.id } });
    await db.listingImage.createMany({
      data: [
        { listingId: listing.id, url: `/images/products/${item.image}.jpg`, thumbnailUrl: `/images/products/${item.image}.jpg`, isCover: true, sortOrder: 0 },
        { listingId: listing.id, url: `/images/products/${item.image}-detail.jpg`, thumbnailUrl: `/images/products/${item.image}-detail.jpg`, isCover: false, sortOrder: 1 },
      ],
    });
  }

  console.log(`Seeded ${listings.length} listings, ${brands.length} brands and ${categoryIds.size} categories.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
