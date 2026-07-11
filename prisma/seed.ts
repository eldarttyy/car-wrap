import { PrismaClient, type OrderStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import seedProducts from "../data/seed-products.json" with { type: "json" };

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo@nopaintwraps.test";
const DEMO_PASSWORD = "NoPaintWraps123!";

type SeedProduct = (typeof seedProducts)[number];

function findProduct(id: string): SeedProduct {
  const product = seedProducts.find((p) => p.id === id);
  if (!product) throw new Error(`Seed product not found: ${id}`);
  return product;
}

function orderItemFrom(productId: string, variantIndex: number, quantity: number) {
  const product = findProduct(productId);
  const variant = product.variants[variantIndex];
  return {
    productId: product.id,
    variantId: variant.id,
    title: product.title,
    image: product.baseImage,
    colorName: variant.colorName,
    finish: variant.finish,
    price: product.basePrice,
    quantity,
  };
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {},
    create: {
      email: DEMO_EMAIL,
      name: "Demo Driver",
      password: passwordHash,
      emailVerified: new Date(),
      mobileNumber: "+1 555-010-2938",
    },
  });

  await prisma.address.deleteMany({ where: { userId: user.id } });
  await prisma.address.createMany({
    data: [
      {
        userId: user.id,
        fullName: "Demo Driver",
        phone: "+1 555-010-2938",
        street: "482 Harbor Freight Rd",
        city: "Reno",
        state: "NV",
        zip: "89502",
        country: "US",
        isDefault: true,
      },
      {
        userId: user.id,
        fullName: "Demo Driver",
        phone: "+1 555-010-2938",
        street: "19 Wrenfield Ave, Unit B",
        city: "Sparks",
        state: "NV",
        zip: "89431",
        country: "US",
        isDefault: false,
      },
    ],
  });

  await prisma.order.deleteMany({ where: { userId: user.id } });

  const defaultShipping = {
    fullName: "Demo Driver",
    phone: "+1 555-010-2938",
    street: "482 Harbor Freight Rd",
    city: "Reno",
    state: "NV",
    zip: "89502",
    country: "US",
  };

  type SeedOrder = {
    status: OrderStatus;
    createdAt: Date;
    items: ReturnType<typeof orderItemFrom>[];
    trackingNumber?: string;
    trackingUrl?: string;
    events: { status: OrderStatus; label: string; location?: string; occurredAt: Date }[];
  };

  const orders: SeedOrder[] = [
    {
      status: "DELIVERED",
      createdAt: daysAgo(21),
      items: [orderItemFrom("tesla-model-3", 0, 1)],
      trackingNumber: "1Z999AA10123456784",
      trackingUrl: "https://www.ups.com/track?tracknum=1Z999AA10123456784",
      events: [
        { status: "PROCESSING", label: "Order placed", occurredAt: daysAgo(21) },
        { status: "PROCESSING", label: "Payment confirmed", occurredAt: daysAgo(20) },
        { status: "SHIPPED", label: "Shipped from Reno, NV", location: "Reno, NV", occurredAt: daysAgo(18) },
        { status: "OUT_FOR_DELIVERY", label: "Out for delivery", location: "Reno, NV", occurredAt: daysAgo(15) },
        { status: "DELIVERED", label: "Delivered", location: "Front door", occurredAt: daysAgo(15) },
      ],
    },
    {
      status: "OUT_FOR_DELIVERY",
      createdAt: daysAgo(5),
      items: [orderItemFrom("ford-f150", 1, 1), orderItemFrom("ford-mustang", 0, 1)],
      trackingNumber: "1Z999AA10198765432",
      trackingUrl: "https://www.ups.com/track?tracknum=1Z999AA10198765432",
      events: [
        { status: "PROCESSING", label: "Order placed", occurredAt: daysAgo(5) },
        { status: "PROCESSING", label: "Payment confirmed", occurredAt: daysAgo(5) },
        { status: "SHIPPED", label: "Shipped from Reno, NV", location: "Reno, NV", occurredAt: daysAgo(3) },
        { status: "OUT_FOR_DELIVERY", label: "Out for delivery", location: "Sparks, NV", occurredAt: daysAgo(0) },
      ],
    },
    {
      status: "PROCESSING",
      createdAt: daysAgo(1),
      items: [orderItemFrom("chevrolet-silverado", 0, 1)],
      events: [
        { status: "PROCESSING", label: "Order placed", occurredAt: daysAgo(1) },
        { status: "PROCESSING", label: "Payment confirmed", occurredAt: daysAgo(1) },
      ],
    },
    {
      status: "CANCELLED",
      createdAt: daysAgo(30),
      items: [orderItemFrom("ford-bronco", 0, 1)],
      events: [
        { status: "PROCESSING", label: "Order placed", occurredAt: daysAgo(30) },
        { status: "CANCELLED", label: "Cancelled by customer", occurredAt: daysAgo(29) },
      ],
    },
  ];

  for (const order of orders) {
    const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    await prisma.order.create({
      data: {
        userId: user.id,
        status: order.status,
        subtotal,
        total: subtotal,
        trackingNumber: order.trackingNumber,
        trackingUrl: order.trackingUrl,
        shippingAddress: defaultShipping,
        createdAt: order.createdAt,
        items: { create: order.items },
        events: { create: order.events },
      },
    });
  }

  console.log(`Seeded demo user: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
