import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate, requirePermission, auditLogAction } from '../../middleware/auth.js';

export const customersRouter = Router();
customersRouter.use(authenticate);

const customerSchema = z.object({
  name: z.string().min(2),
  businessOrFamily: z.string().min(1),
  phone: z.string().min(6),
  secondaryPhone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  city: z.string().min(1),
  tier: z.enum(['Standard', 'Silver', 'Gold', 'VIP']).default('Standard'),
  gstin: z.string().optional(),
  primaryService: z.string().min(1),
  creditLimit: z.coerce.number().int().min(0).default(100000),
  creditDays: z.coerce.number().int().min(0).default(15),
  marketingConsent: z.boolean().default(true),
  referredBy: z.string().optional(),
});

customersRouter.get('/', requirePermission('View'), async (req: Request, res: Response) => {
  const customers = await prisma.customer.findMany({
    where: { tenantId: req.user!.tenantId, archivedAt: null },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ customers });
});

customersRouter.post('/', requirePermission('Create'), async (req: Request, res: Response) => {
  const parsed = customerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid customer payload', details: parsed.error.flatten() });
    return;
  }

  const count = await prisma.customer.count({ where: { tenantId: req.user!.tenantId } });
  const customer = await prisma.customer.create({
    data: {
      tenantId: req.user!.tenantId,
      code: `CUS-${String(count + 1001)}`,
      ...parsed.data,
      email: parsed.data.email || null,
    },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'CUSTOMER_CREATED',
    entity: 'Customer',
    entityId: customer.id,
    newValue: customer,
    ip: req.ip,
  });

  res.status(201).json({ customer });
});

customersRouter.patch('/:id', requirePermission('Edit'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.customer.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Customer not found' });
    return;
  }

  const parsed = customerSchema.partial().extend({
    blacklisted: z.boolean().optional(),
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid update payload', details: parsed.error.flatten() });
    return;
  }

  const updated = await prisma.customer.update({
    where: { id: existing.id },
    data: parsed.data,
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'CUSTOMER_UPDATED',
    entity: 'Customer',
    entityId: updated.id,
    oldValue: existing,
    newValue: updated,
    ip: req.ip,
  });

  res.json({ customer: updated });
});

customersRouter.post('/merge', requirePermission('Edit'), async (req: Request, res: Response) => {
  const schema = z.object({
    primaryId: z.string().min(1),
    duplicateId: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success || parsed.data.primaryId === parsed.data.duplicateId) {
    res.status(400).json({ error: 'Valid primaryId and duplicateId are required' });
    return;
  }

  const [primary, duplicate] = await Promise.all([
    prisma.customer.findFirst({ where: { id: parsed.data.primaryId, tenantId: req.user!.tenantId, archivedAt: null } }),
    prisma.customer.findFirst({ where: { id: parsed.data.duplicateId, tenantId: req.user!.tenantId, archivedAt: null } }),
  ]);

  if (!primary || !duplicate) {
    res.status(404).json({ error: 'Primary or duplicate customer not found' });
    return;
  }

  const merged = await prisma.$transaction(async (tx) => {
    const updatedPrimary = await tx.customer.update({
      where: { id: primary.id },
      data: {
        totalSpend: primary.totalSpend + duplicate.totalSpend,
        totalOrders: primary.totalOrders + duplicate.totalOrders,
        secondaryPhone: primary.secondaryPhone || duplicate.phone,
        email: primary.email || duplicate.email,
      },
    });
    await tx.customer.update({
      where: { id: duplicate.id },
      data: { archivedAt: new Date() },
    });
    return updatedPrimary;
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'CUSTOMERS_MERGED',
    entity: 'Customer',
    entityId: primary.id,
    oldValue: { primary, duplicate },
    newValue: merged,
    ip: req.ip,
  });

  res.json({ customer: merged });
});

customersRouter.delete('/:id', requirePermission('Cancel'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.customer.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Customer not found' });
    return;
  }
  await prisma.customer.update({
    where: { id: existing.id },
    data: { archivedAt: new Date() },
  });
  res.json({ archived: true, id: existing.id });
});
