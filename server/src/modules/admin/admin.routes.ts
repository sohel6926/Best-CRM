import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import {
  authenticate,
  requirePermission,
  requireSuperAdmin,
  auditLogAction,
  isPrivilegedFinanceRole,
} from '../../middleware/auth.js';

export const adminRouter = Router();
adminRouter.use(authenticate);
adminRouter.use(requireSuperAdmin());

// --- Dashboard Overview ---
adminRouter.get('/overview', requirePermission('View'), async (req: Request, res: Response) => {
  const tenantId = req.user!.tenantId;
  const [
    leadsCount,
    customersCount,
    quotationsCount,
    itemsCount,
    pendingApprovalsCount,
    openTicketsCount,
    expenses,
    ledger,
  ] = await Promise.all([
    prisma.lead.count({ where: { tenantId, archivedAt: null } }),
    prisma.customer.count({ where: { tenantId, archivedAt: null } }),
    prisma.quotation.count({ where: { tenantId, archivedAt: null } }),
    prisma.itemMaster.count({ where: { tenantId, archivedAt: null } }),
    prisma.approvalRequest.count({ where: { tenantId, status: 'Pending' } }),
    prisma.supportTicket.count({ where: { tenantId, status: { in: ['open', 'in-progress'] } } }),
    prisma.expense.findMany({ where: { tenantId, archivedAt: null } }),
    prisma.ledgerEntry.findMany({ where: { tenantId } }),
  ]);

  const totalRevenue = ledger
    .filter((l) => l.type === 'Credit')
    .reduce((sum, l) => sum + l.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  res.json({
    metrics: {
      leadsCount,
      customersCount,
      quotationsCount,
      itemsCount,
      pendingApprovalsCount,
      openTicketsCount,
      totalRevenue: isPrivilegedFinanceRole(req.user!.jobRole) ? totalRevenue : null,
      totalExpenses: isPrivilegedFinanceRole(req.user!.jobRole) ? totalExpenses : null,
    },
  });
});

// --- Branches ---
adminRouter.get('/branches', requirePermission('View'), async (req: Request, res: Response) => {
  const branches = await prisma.branch.findMany({
    where: { tenantId: req.user!.tenantId, archivedAt: null },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ branches });
});

adminRouter.post('/branches', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    name: z.string().min(2),
    brand: z.string().min(1),
    type: z.string().min(1),
    gstin: z.string().min(5),
    fssaiNumber: z.string().min(5),
    manager: z.string().min(2),
    phone: z.string().min(6),
    address: z.string().min(3),
    capacityPerDay: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid branch payload', details: parsed.error.flatten() });
    return;
  }
  const count = await prisma.branch.count({ where: { tenantId: req.user!.tenantId } });
  const branch = await prisma.branch.create({
    data: {
      tenantId: req.user!.tenantId,
      code: `BR-${String(count + 101)}`,
      ...parsed.data,
    },
  });
  res.status(201).json({ branch });
});

adminRouter.patch('/branches/:id', requirePermission('Edit'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.branch.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Branch not found' });
    return;
  }
  const updated = await prisma.branch.update({
    where: { id: existing.id },
    data: req.body,
  });
  res.json({ branch: updated });
});

adminRouter.delete('/branches/:id', requirePermission('Cancel'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.branch.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Branch not found' });
    return;
  }
  await prisma.branch.update({ where: { id: existing.id }, data: { archivedAt: new Date() } });
  res.json({ archived: true, id: existing.id });
});

// --- Expenses & Ledger ---
adminRouter.get('/expenses', requirePermission('View'), async (req: Request, res: Response) => {
  const expenses = await prisma.expense.findMany({
    where: { tenantId: req.user!.tenantId, archivedAt: null },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ expenses });
});

adminRouter.post('/expenses', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    title: z.string().min(2),
    category: z.string().min(2),
    amount: z.coerce.number().int().positive(),
    eventRef: z.string().optional(),
    splitMeta: z.any().optional(),
    receiptUrl: z.string().url().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid expense payload', details: parsed.error.flatten() });
    return;
  }

  // Enforce Period Lock check for current month
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const lockedPeriod = await prisma.accountingPeriod.findFirst({
    where: { tenantId: req.user!.tenantId, month: monthKey, locked: true },
  });
  if (lockedPeriod) {
    res.status(403).json({ error: `Accounting period ${monthKey} is locked. Reopen with reason to post.` });
    return;
  }

  const expense = await prisma.expense.create({
    data: {
      tenantId: req.user!.tenantId,
      ...parsed.data,
    },
  });
  res.status(201).json({ expense });
});

adminRouter.get('/ledger', requirePermission('View'), async (req: Request, res: Response) => {
  const entries = await prisma.ledgerEntry.findMany({
    where: { tenantId: req.user!.tenantId },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ ledgerEntries: entries });
});

adminRouter.post('/ledger', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    type: z.enum(['Credit', 'Debit']),
    party: z.string().min(2),
    category: z.string().min(2),
    amount: z.coerce.number().int().positive(),
    mode: z.string().default('UPI'),
    reference: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid ledger entry', details: parsed.error.flatten() });
    return;
  }
  const entry = await prisma.ledgerEntry.create({
    data: { tenantId: req.user!.tenantId, ...parsed.data },
  });
  res.status(201).json({ ledgerEntry: entry });
});

// --- Dynamic Pricing & Coupons ---
adminRouter.get('/pricing-rules', requirePermission('View'), async (req: Request, res: Response) => {
  const rules = await prisma.dynamicPricingRule.findMany({
    where: { tenantId: req.user!.tenantId },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ pricingRules: rules });
});

adminRouter.post('/pricing-rules', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    title: z.string().min(2),
    ruleType: z.string().min(2),
    targetPlan: z.string().min(1),
    discountPercentage: z.coerce.number().min(0).max(90),
    region: z.string().optional(),
    startDate: z.string(),
    endDate: z.string(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid pricing rule', details: parsed.error.flatten() });
    return;
  }
  const rule = await prisma.dynamicPricingRule.create({
    data: { tenantId: req.user!.tenantId, ...parsed.data },
  });
  res.status(201).json({ pricingRule: rule });
});

adminRouter.patch('/pricing-rules/:id', requirePermission('Edit'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.dynamicPricingRule.findFirst({
    where: { id, tenantId: req.user!.tenantId },
  });
  if (!existing) {
    res.status(404).json({ error: 'Pricing rule not found' });
    return;
  }
  const updated = await prisma.dynamicPricingRule.update({
    where: { id: existing.id },
    data: { active: typeof req.body?.active === 'boolean' ? req.body.active : !existing.active },
  });
  res.json({ pricingRule: updated });
});

adminRouter.get('/coupons', requirePermission('View'), async (req: Request, res: Response) => {
  const coupons = await prisma.coupon.findMany({
    where: { tenantId: req.user!.tenantId },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ coupons });
});

adminRouter.post('/coupons', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    code: z.string().min(3).max(24),
    discountPercent: z.coerce.number().min(1).max(90),
    maxUses: z.coerce.number().int().positive().default(100),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid coupon payload', details: parsed.error.flatten() });
    return;
  }
  const coupon = await prisma.coupon.create({
    data: {
      tenantId: req.user!.tenantId,
      code: parsed.data.code.toUpperCase(),
      discountPercent: parsed.data.discountPercent,
      maxUses: parsed.data.maxUses,
    },
  });
  res.status(201).json({ coupon });
});

// --- Support Tickets ---
adminRouter.get('/tickets', requirePermission('View'), async (req: Request, res: Response) => {
  const tickets = await prisma.supportTicket.findMany({
    where: { tenantId: req.user!.tenantId },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ tickets });
});

adminRouter.post('/tickets', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    userName: z.string().min(2),
    userEmail: z.string().email(),
    crmName: z.string().min(2),
    subject: z.string().min(3),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
    assignedTo: z.string().default('Support Desk'),
    message: z.string().min(2),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid ticket payload', details: parsed.error.flatten() });
    return;
  }
  const count = await prisma.supportTicket.count({ where: { tenantId: req.user!.tenantId } });
  const ticket = await prisma.supportTicket.create({
    data: {
      tenantId: req.user!.tenantId,
      ticketNo: `TKT-${String(count + 1001)}`,
      userName: parsed.data.userName,
      userEmail: parsed.data.userEmail,
      crmName: parsed.data.crmName,
      subject: parsed.data.subject,
      priority: parsed.data.priority,
      assignedTo: parsed.data.assignedTo,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: parsed.data.userName,
          text: parsed.data.message,
          createdAt: new Date().toISOString(),
        },
      ],
    },
  });
  res.status(201).json({ ticket });
});

adminRouter.patch('/tickets/:id', requirePermission('Edit'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.supportTicket.findFirst({
    where: { id, tenantId: req.user!.tenantId },
  });
  if (!existing) {
    res.status(404).json({ error: 'Ticket not found' });
    return;
  }
  const currentMsgs = Array.isArray(existing.messages) ? existing.messages : [];
  const nextMsgs =
    typeof req.body?.reply === 'string' && req.body.reply.trim()
      ? [
          ...currentMsgs,
          {
            id: `msg-${Date.now()}`,
            sender: req.user!.name,
            text: req.body.reply.trim(),
            createdAt: new Date().toISOString(),
          },
        ]
      : currentMsgs;

  const updated = await prisma.supportTicket.update({
    where: { id: existing.id },
    data: {
      status: typeof req.body?.status === 'string' ? req.body.status : existing.status,
      messages: nextMsgs as object,
    },
  });
  res.json({ ticket: updated });
});

// --- Targets ---
adminRouter.get('/targets', requirePermission('View'), async (req: Request, res: Response) => {
  const crmId = typeof req.query.crmId === 'string' ? req.query.crmId : undefined;
  const targets = await prisma.targetGoal.findMany({
    where: { tenantId: req.user!.tenantId, ...(crmId ? { crmId } : {}) },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ targets });
});

adminRouter.post('/targets', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    crmId: z.string().default('admin'),
    metric: z.string().min(2),
    targetVal: z.string().min(1),
    achievedVal: z.string().min(1),
    owner: z.string().min(2),
    status: z.enum(['On Track', 'Exceeding', 'At Risk']).default('On Track'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid target payload', details: parsed.error.flatten() });
    return;
  }
  const target = await prisma.targetGoal.create({
    data: { tenantId: req.user!.tenantId, ...parsed.data },
  });
  res.status(201).json({ target });
});

adminRouter.patch('/targets/:id', requirePermission('Edit'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.targetGoal.findFirst({
    where: { id, tenantId: req.user!.tenantId },
  });
  if (!existing) {
    res.status(404).json({ error: 'Target not found' });
    return;
  }
  const updated = await prisma.targetGoal.update({
    where: { id: existing.id },
    data: req.body,
  });
  res.json({ target: updated });
});

adminRouter.delete('/targets/:id', requirePermission('Cancel'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.targetGoal.findFirst({
    where: { id, tenantId: req.user!.tenantId },
  });
  if (!existing) {
    res.status(404).json({ error: 'Target not found' });
    return;
  }
  await prisma.targetGoal.delete({ where: { id: existing.id } });
  res.json({ deleted: true, id: existing.id });
});

// --- Users / Subscriber Accounts & Subscriptions ---
adminRouter.get('/users', requirePermission('View'), async (req: Request, res: Response) => {
  const isSuperAdmin = req.user!.jobRole === 'Super Admin';
  const [users, subscriptions] = await Promise.all([
    prisma.user.findMany({
      where: isSuperAdmin ? {} : { tenantId: req.user!.tenantId },
      select: {
        id: true,
        tenantId: true,
        name: true,
        email: true,
        phone: true,
        jobRole: true,
        businessName: true,
        crmId: true,
        planId: true,
        billingCycle: true,
        status: true,
        region: true,
        allowedModules: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.crmEntityRecord.findMany({
      where: {
        ...(isSuperAdmin ? {} : { tenantId: req.user!.tenantId }),
        moduleKey: 'subscription',
        archivedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  res.json({ users, subscriptions });
});

adminRouter.post('/users', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(8).optional(),
    password: z.string().min(6).default('Welcome@123'),
    businessName: z.string().min(2),
    crmId: z.string().default('catering-crm'),
    planId: z.enum(['starter', 'professional', 'enterprise']).default('professional'),
    billingCycle: z.enum(['monthly', 'quarterly', 'yearly']).default('yearly'),
    amountPaid: z.number().nonnegative().optional(),
    jobRole: z.string().default('Owner'),
    allowedModules: z.array(z.string()).optional(),
    region: z.string().optional(),
    tenantId: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid user payload', details: parsed.error.flatten() });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  // Create an isolated tenant per business Owner account unless a specific tenantId is provided
  let targetTenantId = parsed.data.tenantId || req.user!.tenantId;
  if (!parsed.data.tenantId && parsed.data.jobRole === 'Owner') {
    const slugBase = parsed.data.businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${slugBase || 'biz'}-${Date.now().toString(36)}`;
    const newTenant = await prisma.tenant.create({
      data: {
        name: parsed.data.businessName,
        slug,
        planId: parsed.data.planId,
      },
    });
    targetTenantId = newTenant.id;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await prisma.user.create({
    data: {
      tenantId: targetTenantId,
      name: parsed.data.name,
      email,
      phone: parsed.data.phone,
      passwordHash,
      jobRole: parsed.data.jobRole,
      businessName: parsed.data.businessName,
      crmId: parsed.data.crmId,
      planId: parsed.data.planId,
      billingCycle: parsed.data.billingCycle,
      region: parsed.data.region,
      allowedModules: parsed.data.allowedModules ? (parsed.data.allowedModules as object) : undefined,
      status: 'active',
    },
    select: {
      id: true,
      tenantId: true,
      name: true,
      email: true,
      phone: true,
      jobRole: true,
      businessName: true,
      crmId: true,
      planId: true,
      billingCycle: true,
      status: true,
      region: true,
      allowedModules: true,
      createdAt: true,
    },
  });

  const startDate = new Date();
  const endDate = new Date(startDate);
  if (parsed.data.billingCycle === 'yearly') {
    endDate.setFullYear(endDate.getFullYear() + 1);
  } else if (parsed.data.billingCycle === 'quarterly') {
    endDate.setMonth(endDate.getMonth() + 3);
  } else {
    endDate.setMonth(endDate.getMonth() + 1);
  }

  const defaultBaseAmount =
    parsed.data.planId === 'starter' ? 999 : parsed.data.planId === 'professional' ? 2499 : 4999;
  const computedAmount =
    parsed.data.amountPaid ??
    (parsed.data.billingCycle === 'yearly'
      ? defaultBaseAmount * 10
      : parsed.data.billingCycle === 'quarterly'
      ? defaultBaseAmount * 3
      : defaultBaseAmount);

  await prisma.crmEntityRecord.create({
    data: {
      tenantId: targetTenantId,
      crmId: parsed.data.crmId,
      moduleKey: 'subscription',
      code: `SUB-${Date.now().toString().slice(-5)}`,
      status: 'Active',
      data: {
        planId: parsed.data.planId,
        billingCycle: parsed.data.billingCycle,
        amountPaid: computedAmount,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
    },
  });

  res.status(201).json({ user });
});

adminRouter.post('/users/:id/subscriptions', requirePermission('Approve'), async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const schema = z.object({
    crmId: z.string().min(2),
    planId: z.enum(['starter', 'professional', 'enterprise']).default('professional'),
    billingCycle: z.enum(['monthly', 'yearly']).default('monthly'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid subscription payload' });
    return;
  }

  const startDate = new Date();
  const endDate = new Date(startDate);
  if (parsed.data.billingCycle === 'yearly') {
    endDate.setFullYear(endDate.getFullYear() + 1);
  } else {
    endDate.setMonth(endDate.getMonth() + 1);
  }

  const subData = {
    planId: parsed.data.planId,
    billingCycle: parsed.data.billingCycle,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };

  const existingSub = await prisma.crmEntityRecord.findFirst({
    where: {
      tenantId: target.tenantId,
      crmId: parsed.data.crmId,
      moduleKey: 'subscription',
      archivedAt: null,
    },
  });

  const subscription = existingSub
    ? await prisma.crmEntityRecord.update({
        where: { id: existingSub.id },
        data: { status: 'Active', data: subData },
      })
    : await prisma.crmEntityRecord.create({
        data: {
          tenantId: target.tenantId,
          crmId: parsed.data.crmId,
          moduleKey: 'subscription',
          code: `SUB-${Date.now().toString().slice(-5)}`,
          status: 'Active',
          data: subData,
        },
      });

  await prisma.user.update({
    where: { id: target.id },
    data: {
      crmId: parsed.data.crmId,
      planId: parsed.data.planId,
      billingCycle: parsed.data.billingCycle,
    },
  });

  res.status(201).json({ subscription });
});

adminRouter.patch('/users/:id/role', requirePermission('Approve'), async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const updated = await prisma.user.update({
    where: { id: existing.id },
    data: {
      jobRole: typeof req.body?.jobRole === 'string' ? req.body.jobRole : existing.jobRole,
      status: typeof req.body?.status === 'string' ? req.body.status : existing.status,
      crmId: typeof req.body?.crmId === 'string' ? req.body.crmId : existing.crmId,
      planId: typeof req.body?.planId === 'string' ? req.body.planId : existing.planId,
      billingCycle: typeof req.body?.billingCycle === 'string' ? req.body.billingCycle : existing.billingCycle,
      allowedModules: Array.isArray(req.body?.allowedModules)
        ? (req.body.allowedModules as object)
        : undefined,
    },
    select: {
      id: true,
      name: true,
      email: true,
      jobRole: true,
      status: true,
      crmId: true,
      planId: true,
      billingCycle: true,
      allowedModules: true,
    },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'USER_ACCESS_UPDATED',
    entity: 'User',
    entityId: updated.id,
    oldValue: { jobRole: existing.jobRole, status: existing.status, allowedModules: existing.allowedModules },
    newValue: updated,
    ip: req.ip,
  });

  res.json({ user: updated });
});

adminRouter.delete('/users/:id', requirePermission('Cancel'), async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  await prisma.user.update({
    where: { id: existing.id },
    data: { status: 'blocked' },
  });
  res.json({ blocked: true, id: existing.id });
});

// --- Sales & Subscription Ledger ---
adminRouter.get('/sales', requirePermission('View'), async (req: Request, res: Response) => {
  const isSuperAdmin = req.user!.jobRole === 'Super Admin';
  const credits = await prisma.ledgerEntry.findMany({
    where: {
      ...(isSuperAdmin ? {} : { tenantId: req.user!.tenantId }),
      type: 'Credit',
    },
    orderBy: { createdAt: 'desc' },
    take: 250,
  });
  res.json({ sales: credits });
});

// --- Website Config, Announcement & Dynamic Prices ---
adminRouter.get('/site-config', requirePermission('View'), async (req: Request, res: Response) => {
  const record = await prisma.crmEntityRecord.findFirst({
    where: {
      tenantId: req.user!.tenantId,
      crmId: 'admin',
      moduleKey: 'site-config',
      archivedAt: null,
    },
  });
  res.json({ config: record?.data || null });
});

adminRouter.patch('/site-config', requirePermission('Edit'), async (req: Request, res: Response) => {
  const existing = await prisma.crmEntityRecord.findFirst({
    where: {
      tenantId: req.user!.tenantId,
      crmId: 'admin',
      moduleKey: 'site-config',
      archivedAt: null,
    },
  });

  const merged = {
    ...(existing?.data && typeof existing.data === 'object' ? (existing.data as Record<string, unknown>) : {}),
    ...(req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {}),
  };

  const saved = existing
    ? await prisma.crmEntityRecord.update({
        where: { id: existing.id },
        data: { data: merged as object },
      })
    : await prisma.crmEntityRecord.create({
        data: {
          tenantId: req.user!.tenantId,
          crmId: 'admin',
          moduleKey: 'site-config',
          code: 'SITE-CFG',
          status: 'Active',
          data: merged as object,
        },
      });

  res.json({ config: saved.data });
});

// --- Cross-Tenant Client CRM Data Explorer ---
adminRouter.get('/crm-records', requirePermission('View'), async (req: Request, res: Response) => {
  const isSuperAdmin = req.user!.jobRole === 'Super Admin';
  const tenantId =
    isSuperAdmin && typeof req.query.tenantId === 'string' && req.query.tenantId !== 'all'
      ? req.query.tenantId
      : isSuperAdmin
      ? undefined
      : req.user!.tenantId;
  const crmId = typeof req.query.crmId === 'string' && req.query.crmId !== 'all' ? req.query.crmId : undefined;
  const moduleKey =
    typeof req.query.moduleKey === 'string' && req.query.moduleKey !== 'all'
      ? req.query.moduleKey
      : undefined;

  const [tenants, records] = await Promise.all([
    prisma.tenant.findMany({
      where: isSuperAdmin ? {} : { id: req.user!.tenantId },
      select: { id: true, name: true, slug: true, planId: true, active: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.crmEntityRecord.findMany({
      where: {
        ...(tenantId ? { tenantId } : {}),
        ...(crmId ? { crmId } : {}),
        ...(moduleKey ? { moduleKey } : { moduleKey: { notIn: ['subscription', 'site-config'] } }),
        archivedAt: null,
      },
      include: { tenant: { select: { name: true, slug: true } } },
      orderBy: { updatedAt: 'desc' },
      take: 250,
    }),
  ]);

  res.json({ tenants, records });
});

// --- Audit Logs ---
adminRouter.get('/audit-logs', requirePermission('View'), async (req: Request, res: Response) => {
  const logs = await prisma.auditLog.findMany({
    where: { tenantId: req.user!.tenantId },
    orderBy: { createdAt: 'desc' },
    take: 250,
  });
  res.json({ auditLogs: logs });
});

// --- Marketing Campaigns ---
adminRouter.get('/marketing', requirePermission('View'), async (req: Request, res: Response) => {
  const records = await prisma.crmEntityRecord.findMany({
    where: {
      tenantId: req.user!.tenantId,
      crmId: 'admin',
      moduleKey: 'marketing',
      archivedAt: null,
    },
    orderBy: { createdAt: 'desc' },
  });
  const campaigns = records.map((r) => {
    const d = (r.data as Record<string, unknown>) || {};
    return {
      id: r.id,
      code: r.code,
      channel: String(d.channel || 'Meta (Instagram & Facebook)'),
      campaignName: String(d.campaignName || r.code),
      monthlyBudget: Number(d.monthlyBudget || 0),
      actualSpend: Number(d.actualSpend || 0),
      leadsGenerated: Number(d.leadsGenerated || 0),
      conversions: Number(d.conversions || 0),
      costPerLead: Number(d.costPerLead || 0),
      roas: String(d.roas || '0x'),
      status: r.status || 'Active',
    };
  });
  res.json({ campaigns });
});

adminRouter.post('/marketing', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    channel: z.string().min(2),
    campaignName: z.string().min(2),
    monthlyBudget: z.coerce.number().min(0),
    actualSpend: z.coerce.number().min(0),
    leadsGenerated: z.coerce.number().int().min(0),
    conversions: z.coerce.number().int().min(0),
    roas: z.string().default('0x'),
    status: z.enum(['Active', 'Optimizing', 'Paused']).default('Active'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid campaign payload', details: parsed.error.flatten() });
    return;
  }
  const leadsGen = Math.max(1, parsed.data.leadsGenerated);
  const costPerLead = Math.round(parsed.data.actualSpend / leadsGen);
  const count = await prisma.crmEntityRecord.count({
    where: { tenantId: req.user!.tenantId, crmId: 'admin', moduleKey: 'marketing' },
  });
  const code = `AD-${String(count + 1).padStart(2, '0')}`;
  const created = await prisma.crmEntityRecord.create({
    data: {
      tenantId: req.user!.tenantId,
      crmId: 'admin',
      moduleKey: 'marketing',
      code,
      status: parsed.data.status,
      data: {
        ...parsed.data,
        costPerLead,
      },
    },
  });
  res.status(201).json({
    campaign: {
      id: created.id,
      code: created.code,
      ...parsed.data,
      costPerLead,
    },
  });
});

adminRouter.patch('/marketing/:id', requirePermission('Edit'), async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const existing = await prisma.crmEntityRecord.findFirst({
    where: { id, tenantId: req.user!.tenantId, crmId: 'admin', moduleKey: 'marketing', archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Campaign not found' });
    return;
  }
  const prev = (existing.data as Record<string, unknown>) || {};
  const nextData = {
    channel: typeof req.body?.channel === 'string' ? req.body.channel : prev.channel,
    campaignName: typeof req.body?.campaignName === 'string' ? req.body.campaignName : prev.campaignName,
    monthlyBudget: req.body?.monthlyBudget !== undefined ? Number(req.body.monthlyBudget) : Number(prev.monthlyBudget || 0),
    actualSpend: req.body?.actualSpend !== undefined ? Number(req.body.actualSpend) : Number(prev.actualSpend || 0),
    leadsGenerated: req.body?.leadsGenerated !== undefined ? Number(req.body.leadsGenerated) : Number(prev.leadsGenerated || 0),
    conversions: req.body?.conversions !== undefined ? Number(req.body.conversions) : Number(prev.conversions || 0),
    roas: typeof req.body?.roas === 'string' ? req.body.roas : String(prev.roas || '0x'),
    status: typeof req.body?.status === 'string' ? req.body.status : existing.status,
  };
  const costPerLead = Math.round(Number(nextData.actualSpend) / Math.max(1, Number(nextData.leadsGenerated)));
  const updated = await prisma.crmEntityRecord.update({
    where: { id: existing.id },
    data: {
      status: String(nextData.status),
      data: { ...nextData, costPerLead },
    },
  });
  res.json({
    campaign: {
      id: updated.id,
      code: updated.code,
      ...nextData,
      costPerLead,
    },
  });
});

adminRouter.delete('/marketing/:id', requirePermission('Cancel'), async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const existing = await prisma.crmEntityRecord.findFirst({
    where: { id, tenantId: req.user!.tenantId, crmId: 'admin', moduleKey: 'marketing', archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Campaign not found' });
    return;
  }
  await prisma.crmEntityRecord.update({
    where: { id: existing.id },
    data: { archivedAt: new Date() },
  });
  res.json({ deleted: true, id: existing.id });
});
