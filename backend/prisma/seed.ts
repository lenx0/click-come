import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Click Come...');

  const adminPass = await bcrypt.hash('admin123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@clickcome.com' },
    update: {},
    create: {
      name: 'Thiago Beraldo',
      email: 'admin@clickcome.com',
      passwordHash: adminPass,
      role: Role.ADMIN,
    },
  });

  const kitchenPass = await bcrypt.hash('kitchen123', 12);
  await prisma.user.upsert({
    where: { email: 'cozinha@clickcome.com' },
    update: {},
    create: {
      name: 'Cozinha',
      email: 'cozinha@clickcome.com',
      passwordHash: kitchenPass,
      role: Role.KITCHEN,
    },
  });

  const burgers = await prisma.category.upsert({
    where: { slug: 'hamburgueres' },
    update: {},
    create: { name: 'Hambúrgueres', slug: 'hamburgueres', position: 1 },
  });
  const drinks = await prisma.category.upsert({
    where: { slug: 'bebidas' },
    update: {},
    create: { name: 'Bebidas', slug: 'bebidas', position: 2 },
  });
  const sides = await prisma.category.upsert({
    where: { slug: 'acompanhamentos' },
    update: {},
    create: { name: 'Acompanhamentos', slug: 'acompanhamentos', position: 3 },
  });

  const products = [
    {
      name: 'Click Burger Clássico', slug: 'click-burger-classico',
      description: 'Pão brioche, blend 150g, queijo cheddar, alface, tomate, molho da casa.',
      ingredients: 'Pão brioche, blend 150g, cheddar, alface, tomate, molho',
      price: 28.9, image: null, featured: true, categoryId: burgers.id,
      prepTimeMin: 15,
    },
    {
      name: 'Duplo Bacon', slug: 'duplo-bacon',
      description: '2 blends 120g, bacon crocante, cheddar duplo, cebola caramelizada.',
      ingredients: '2 blends, bacon, cheddar duplo, cebola caramelizada',
      price: 36.9, image: null, featured: true, categoryId: burgers.id,
      prepTimeMin: 18,
    },
    {
      name: 'Coca-Cola 350ml', slug: 'coca-cola-350',
      description: 'Refrigerante Coca-Cola lata 350ml.',
      price: 7.5, image: null, categoryId: drinks.id,
    },
    {
      name: 'Batata Frita', slug: 'batata-frita',
      description: 'Porção de batata frita crocante 300g.',
      price: 18.9, image: null, featured: true, categoryId: sides.id,
      prepTimeMin: 8,
    },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }

  const additionals = [
    { name: 'Queijo extra', price: 4 },
    { name: 'Bacon extra', price: 6 },
    { name: 'Ovo', price: 3 },
    { name: 'Cebola caramelizada', price: 3.5 },
  ];
  for (const a of additionals) {
    await prisma.additional.upsert({
      where: { id: a.name },
      update: {},
      create: { id: a.name, ...a },
    });
  }

  await prisma.coupon.upsert({
    where: { code: 'BEMVINDO10' },
    update: {},
    create: {
      code: 'BEMVINDO10',
      type: 'PERCENT',
      value: 10,
      minOrder: 30,
      maxUses: 1000,
    },
  });

  await prisma.setting.upsert({
    where: { key: 'store' },
    update: {},
    create: {
      key: 'store',
      value: {
        name: 'Click Come',
        owner: 'Thiago Beraldo',
        deliveryFee: 7,
        openHours: '18:00-23:30',
        phone: '(11) 90000-0000',
      },
    },
  });

  console.log('✅ Seed concluído.');
  console.log('   Admin: admin@clickcome.com / admin123');
  console.log('   Cozinha: cozinha@clickcome.com / kitchen123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
