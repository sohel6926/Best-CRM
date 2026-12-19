import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const defaultTenant = await prisma.tenant.upsert({
    where: { slug: 'shelvi-codtech' },
    update: {},
    create: {
      name: 'Shelvi & Codtech Hospitality Group',
      slug: 'shelvi-codtech',
      planId: 'enterprise',
    },
  });

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@bestcrm.in';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123456';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      tenantId: defaultTenant.id,
      name: 'Sainadh Sahu',
      email: adminEmail,
      phone: '9876543210',
      passwordHash,
      jobRole: 'Super Admin',
      businessName: 'Shelvi & Codtech Hospitality Group',
      crmId: 'catering-crm',
      planId: 'enterprise',
      billingCycle: 'annual',
      status: 'active',
      region: 'Hyderabad',
    },
  });

  const demoCustomerEmail = process.env.SEED_CUSTOMER_EMAIL || 'demo.customer@bestcrm.in';
  const demoCustomerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Customer@123';
  const demoCustomerHash = await bcrypt.hash(demoCustomerPassword, 12);

  await prisma.user.upsert({
    where: { email: demoCustomerEmail },
    update: {},
    create: {
      tenantId: defaultTenant.id,
      name: 'Demo Customer',
      email: demoCustomerEmail,
      phone: '9876543211',
      passwordHash: demoCustomerHash,
      jobRole: 'Owner',
      businessName: 'Shelvi Demo Catering',
      crmId: 'catering-crm',
      planId: 'professional',
      billingCycle: 'monthly',
      status: 'active',
      region: 'Hyderabad',
    },
  });

  const existingBranches = await prisma.branch.count({
    where: { tenantId: defaultTenant.id },
  });
  if (existingBranches === 0) {
    await prisma.branch.create({
      data: {
        tenantId: defaultTenant.id,
        code: 'BR-001',
        name: 'Central Kitchen & HQ',
        brand: 'Shelvi Hospitality',
        type: 'Central Kitchen',
        gstin: '36AABCS1234A1Z5',
        fssaiNumber: '13624011000451',
        manager: 'Sainadh Sahu',
        phone: '+91 9876543210',
        address: 'Madhapur, Hyderabad, Telangana',
        capacityPerDay: '5000 Meals',
        status: 'Active',
      },
    });
  }

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const existingPeriod = await prisma.accountingPeriod.findFirst({
    where: { tenantId: defaultTenant.id, month: currentMonth },
  });
  if (!existingPeriod) {
    await prisma.accountingPeriod.create({
      data: {
        tenantId: defaultTenant.id,
        month: currentMonth,
        status: 'Open',
      },
    });
  }

  console.log('Seed completed for tenant:', defaultTenant.slug);
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
