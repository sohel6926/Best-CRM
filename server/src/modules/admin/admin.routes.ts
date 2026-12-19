import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import {
  authenticate,
  requirePermission,
  auditLogAction,
  isPrivilegedFinanceRole,
} from '../../middleware/auth.js';

export const adminRouter = Router();
adminRouter.use(authenticate);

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

// --- Users / Subscriber Accounts ---
adminRouter.get('/users', requirePermission('View'), async (req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    where: { tenantId: req.user!.tenantId },
    select: {
      id: true,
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
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ users });
});

adminRouter.patch('/users/:id/role', requirePermission('Approve'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.user.findFirst({
    where: { id, tenantId: req.user!.tenantId },
  });
  if (!existing) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const updated = await prisma.user.update({
    where: { id: existing.id },
    data: {
      jobRole: typeof req.body?.jobRole === 'string' ? req.body.jobRole : existing.jobRole,
      status: typeof req.body?.status === 'string' ? req.body.status : existing.status,
    },
    select: { id: true, name: true, email: true, jobRole: true, status: true },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'USER_ROLE_UPDATED',
    entity: 'User',
    entityId: updated.id,
    oldValue: { jobRole: existing.jobRole, status: existing.status },
    newValue: updated,
    ip: req.ip,
  });

  res.json({ user: updated });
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
