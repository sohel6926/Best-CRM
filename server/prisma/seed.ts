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

  const oneYearLater = new Date(Date.now() + 365 * 86400 * 1000).toISOString();

  // Seed dedicated backend accounts & active subscriptions for all 7 CRM panels
  const crmAccounts = [
    {
      crmId: 'catering-crm',
      slug: 'demo-catering-crm',
      tenantName: 'Sri Sai Royal Catering',
      userName: 'Catering Demo Owner',
      email: 'catering@bestcrm.in',
      password: 'Catering@123',
      phone: '9876543201',
    },
    {
      crmId: 'hotel-crm',
      slug: 'demo-hotel-crm',
      tenantName: 'Grand Deccan Residency',
      userName: 'Hotel Demo Owner',
      email: 'hotel@bestcrm.in',
      password: 'Hotel@123',
      phone: '9876543202',
    },
    {
      crmId: 'hostel-crm',
      slug: 'demo-hostel-crm',
      tenantName: 'Sri Balaji Executive Hostel',
      userName: 'Hostel Demo Owner',
      email: 'hostel@bestcrm.in',
      password: 'Hostel@123',
      phone: '9876543203',
    },
    {
      crmId: 'lunch-box-crm',
      slug: 'demo-tiffin-crm',
      tenantName: 'Annapurna Daily Tiffins',
      userName: 'Tiffin Demo Owner',
      email: 'tiffin@bestcrm.in',
      password: 'Tiffin@123',
      phone: '9876543204',
    },
    {
      crmId: 'cloud-kitchen-crm',
      slug: 'demo-cloud-kitchen-crm',
      tenantName: 'Biryani & Bowls Cloud Kitchen',
      userName: 'Cloud Kitchen Demo Owner',
      email: 'cloudkitchen@bestcrm.in',
      password: 'Kitchen@123',
      phone: '9876543205',
    },
    {
      crmId: 'pickles-sales-crm',
      slug: 'demo-pickles-crm',
      tenantName: 'Godavari Homemade Pickles',
      userName: 'Pickles Demo Owner',
      email: 'pickles@bestcrm.in',
      password: 'Pickles@123',
      phone: '9876543206',
    },
    {
      crmId: 'bakery-canteen-crm',
      slug: 'demo-bakery-crm',
      tenantName: 'Royal Oven Bakery & Canteen',
      userName: 'Bakery Demo Owner',
      email: 'bakery@bestcrm.in',
      password: 'Bakery@123',
      phone: '9876543207',
    },
  ];

  for (const acc of crmAccounts) {
    const crmTenant = await prisma.tenant.upsert({
      where: { slug: acc.slug },
      update: {},
      create: {
        name: acc.tenantName,
        slug: acc.slug,
        planId: 'professional',
      },
    });

    const hash = await bcrypt.hash(acc.password, 12);
    await prisma.user.upsert({
      where: { email: acc.email },
      update: {},
      create: {
        tenantId: crmTenant.id,
        name: acc.userName,
        email: acc.email,
        phone: acc.phone,
        passwordHash: hash,
        jobRole: 'Owner',
        businessName: acc.tenantName,
        crmId: acc.crmId,
        planId: 'professional',
        billingCycle: 'annual',
        status: 'active',
        region: 'Hyderabad',
      },
    });

    // Ensure active subscription record exists for both the dedicated tenant and defaultTenant (demo.customer@bestcrm.in)
    for (const tId of [crmTenant.id, defaultTenant.id]) {
      const existingSub = await prisma.crmEntityRecord.findFirst({
        where: {
          tenantId: tId,
          crmId: acc.crmId,
          moduleKey: 'subscription',
          status: 'Active',
          archivedAt: null,
        },
      });
      if (!existingSub) {
        await prisma.crmEntityRecord.create({
          data: {
            tenantId: tId,
            crmId: acc.crmId,
            moduleKey: 'subscription',
            code: `SUB-${acc.crmId.toUpperCase()}`,
            status: 'Active',
            data: {
              planId: 'professional',
              billingCycle: 'annual',
              startDate: new Date().toISOString(),
              endDate: oneYearLater,
            },
          },
        });
      }
    }
  }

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
        locked: false,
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
