import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate, auditLogAction } from '../../middleware/auth.js';

export const customerPortalRouter = Router();
customerPortalRouter.use(authenticate);

customerPortalRouter.get('/profile', async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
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
      createdAt: true,
    },
  });

  if (!user) {
    res.status(404).json({ error: 'Customer profile not found' });
    return;
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: user.tenantId },
    select: { id: true, name: true, slug: true, planId: true, active: true },
  });

  res.json({ profile: user, tenant });
});

customerPortalRouter.patch('/profile', async (req: Request, res: Response) => {
  const schema = z.object({
    name: z.string().min(2).optional(),
    phone: z.string().regex(/^\d{10}$/, 'Mobile number must be exactly 10 digits').optional(),
    businessName: z.string().min(2).optional(),
    region: z.string().min(2).optional(),
    crmId: z.string().min(2).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile update', details: parsed.error.flatten() });
    return;
  }

  const updated = await prisma.user.update({
    where: { id: req.user!.id },
    data: parsed.data,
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
      createdAt: true,
    },
  });

  res.json({ profile: updated });
});

customerPortalRouter.get('/plans', async (req: Request, res: Response) => {
  const [user, subs] = await Promise.all([
    prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        planId: true,
        billingCycle: true,
        crmId: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.crmEntityRecord.findMany({
      where: {
        tenantId: req.user!.tenantId,
        moduleKey: 'subscription',
        status: 'Active',
        archivedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  if (!user) {
    res.status(404).json({ error: 'Account not found' });
    return;
  }

  if (subs.length > 0) {
    res.json({
      purchasedPlans: subs.map((s) => {
        const d = s.data as Record<string, unknown>;
        return {
          id: s.id,
          crmId: s.crmId,
          planId: String(d.planId || user.planId),
          billingCycle: String(d.billingCycle || 'monthly'),
          startDate: String(d.startDate || s.createdAt.toISOString()),
          endDate: String(d.endDate || s.createdAt.toISOString()),
          status: s.status,
        };
      }),
    });
    return;
  }

  const startDate = user.createdAt;
  const endDate = new Date(startDate);
  if (user.billingCycle === 'yearly' || user.billingCycle === 'annual') {
    endDate.setFullYear(endDate.getFullYear() + 1);
  } else {
    endDate.setMonth(endDate.getMonth() + 1);
  }

  res.json({
    purchasedPlans: user.crmId
      ? [
          {
            id: `sub-${req.user!.id}`,
            crmId: user.crmId,
            planId: user.planId,
            billingCycle: user.billingCycle === 'annual' ? 'yearly' : user.billingCycle,
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            status: user.status === 'active' ? 'Active' : user.status,
          },
        ]
      : [],
  });
});

customerPortalRouter.post('/subscribe', async (req: Request, res: Response) => {
  const schema = z.object({
    crmId: z.string().min(2),
    planId: z.enum(['starter', 'professional', 'enterprise']).default('professional'),
    billingCycle: z.enum(['monthly', 'yearly']).default('monthly'),
    amountPaid: z.coerce.number().int().min(0).default(0),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid subscription payload', details: parsed.error.flatten() });
    return;
  }

  const startDate = new Date();
  const endDate = new Date(startDate);
  if (parsed.data.billingCycle === 'yearly') {
    endDate.setFullYear(endDate.getFullYear() + 1);
  } else {
    endDate.setMonth(endDate.getMonth() + 1);
  }

  const existing = await prisma.crmEntityRecord.findFirst({
    where: {
      tenantId: req.user!.tenantId,
      crmId: parsed.data.crmId,
      moduleKey: 'subscription',
      archivedAt: null,
    },
  });

  const subData = {
    planId: parsed.data.planId,
    billingCycle: parsed.data.billingCycle,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    amountPaid: parsed.data.amountPaid,
  };

  const subscription = existing
    ? await prisma.crmEntityRecord.update({
        where: { id: existing.id },
        data: { status: 'Active', data: subData },
      })
    : await prisma.crmEntityRecord.create({
        data: {
          tenantId: req.user!.tenantId,
          crmId: parsed.data.crmId,
          moduleKey: 'subscription',
          code: `SUB-${Date.now().toString().slice(-5)}`,
          status: 'Active',
          data: subData,
        },
      });

  await prisma.user.update({
    where: { id: req.user!.id },
    data: {
      crmId: parsed.data.crmId,
      planId: parsed.data.planId,
      billingCycle: parsed.data.billingCycle,
    },
  });

  if (parsed.data.amountPaid > 0) {
    await prisma.ledgerEntry.create({
      data: {
        tenantId: req.user!.tenantId,
        type: 'Credit',
        party: req.user!.name,
        category: `CRM Subscription (${parsed.data.crmId})`,
        amount: parsed.data.amountPaid,
        mode: 'Online',
        reference: subscription.code,
      },
    });
  }

  res.status(201).json({
    subscription: {
      id: subscription.id,
      crmId: subscription.crmId,
      ...subData,
      status: subscription.status,
    },
  });
});

customerPortalRouter.get('/tickets', async (req: Request, res: Response) => {
  const [tickets, inquiries] = await Promise.all([
    prisma.supportTicket.findMany({
      where: {
        tenantId: req.user!.tenantId,
        userEmail: req.user!.email,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.lead.findMany({
      where: {
        email: req.user!.email,
        archivedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const mappedInquiries = inquiries.map((lead) => ({
    id: lead.id,
    ticketNo: lead.code,
    crmName: lead.crmInterest,
    subject: `${lead.source}: ${lead.crmInterest}`,
    priority: lead.score === 'HOT' ? 'high' : 'medium',
    status: lead.status,
    sourceType: 'Admin Inquiry',
    createdAt: lead.createdAt,
  }));

  const mappedTickets = tickets.map((t) => ({
    ...t,
    sourceType: 'Support Ticket',
  }));

  res.json({ tickets: [...mappedTickets, ...mappedInquiries] });
});

customerPortalRouter.post('/tickets', async (req: Request, res: Response) => {
  const schema = z.object({
    subject: z.string().min(3),
    crmName: z.string().min(2),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
    message: z.string().min(3),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid ticket payload', details: parsed.error.flatten() });
    return;
  }

  const count = await prisma.supportTicket.count({
    where: { tenantId: req.user!.tenantId },
  });

  const ticket = await prisma.supportTicket.create({
    data: {
      tenantId: req.user!.tenantId,
      ticketNo: `TKT-${String(count + 1001)}`,
      userName: req.user!.name,
      userEmail: req.user!.email,
      crmName: parsed.data.crmName,
      subject: parsed.data.subject,
      priority: parsed.data.priority,
      status: 'open',
      assignedTo: 'Support Desk',
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: req.user!.name,
          text: parsed.data.message,
          createdAt: new Date().toISOString(),
        },
      ],
    },
  });

  res.status(201).json({ ticket });
});

// --- Owner-Managed Employee Access & Page Permissions ---
customerPortalRouter.get('/staff-access', async (req: Request, res: Response) => {
  if (!['Owner', 'Super Admin'].includes(req.user!.jobRole)) {
    res.status(403).json({ error: 'Only the Account Owner can view employee credentials' });
    return;
  }

  const crmId = typeof req.query.crmId === 'string' ? req.query.crmId : undefined;
  const employees = await prisma.user.findMany({
    where: {
      tenantId: req.user!.tenantId,
      jobRole: { notIn: ['Owner', 'Super Admin'] },
      ...(crmId ? { crmId } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      jobRole: true,
      crmId: true,
      allowedModules: true,
      status: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ employees });
});

customerPortalRouter.post('/staff-access', async (req: Request, res: Response) => {
  if (!['Owner', 'Super Admin'].includes(req.user!.jobRole)) {
    res.status(403).json({ error: 'Only the Account Owner can create employee credentials' });
    return;
  }

  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().regex(/^\d{10}$/, 'Mobile number must be 10 digits').optional(),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    jobRole: z.string().min(2),
    crmId: z.string().min(2),
    allowedModules: z.array(z.string()).min(1, 'Select at least one allowed page'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid employee payload', details: parsed.error.flatten() });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ error: 'An account with this Email ID already exists' });
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const employee = await prisma.user.create({
    data: {
      tenantId: req.user!.tenantId,
      name: parsed.data.name.trim(),
      email,
      phone: parsed.data.phone,
      passwordHash,
      jobRole: parsed.data.jobRole,
      crmId: parsed.data.crmId,
      allowedModules: parsed.data.allowedModules as object,
      planId: 'professional',
      billingCycle: 'monthly',
      status: 'active',
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      jobRole: true,
      crmId: true,
      allowedModules: true,
      status: true,
      createdAt: true,
    },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'STAFF_CREDENTIALS_CREATED',
    entity: 'User',
    entityId: employee.id,
    newValue: { email: employee.email, jobRole: employee.jobRole, crmId: employee.crmId, allowedModules: parsed.data.allowedModules },
    ip: req.ip,
  });

  res.status(201).json({ employee });
});

customerPortalRouter.patch('/staff-access/:id', async (req: Request, res: Response) => {
  if (!['Owner', 'Super Admin'].includes(req.user!.jobRole)) {
    res.status(403).json({ error: 'Only the Account Owner can update employee access' });
    return;
  }

  const id = String(req.params.id);
  const existing = await prisma.user.findFirst({
    where: {
      id,
      tenantId: req.user!.tenantId,
      jobRole: { notIn: ['Owner', 'Super Admin'] },
    },
  });
  if (!existing) {
    res.status(404).json({ error: 'Employee account not found' });
    return;
  }

  const schema = z.object({
    jobRole: z.string().min(2).optional(),
    allowedModules: z.array(z.string()).min(1).optional(),
    status: z.enum(['active', 'suspended']).optional(),
    password: z.string().min(6).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid update payload', details: parsed.error.flatten() });
    return;
  }

  const passwordHash = parsed.data.password
    ? await bcrypt.hash(parsed.data.password, 12)
    : undefined;

  const updated = await prisma.user.update({
    where: { id: existing.id },
    data: {
      jobRole: parsed.data.jobRole ?? existing.jobRole,
      allowedModules: parsed.data.allowedModules ? (parsed.data.allowedModules as object) : undefined,
      status: parsed.data.status ?? existing.status,
      ...(passwordHash ? { passwordHash } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      jobRole: true,
      crmId: true,
      allowedModules: true,
      status: true,
    },
  });

  res.json({ employee: updated });
});

customerPortalRouter.delete('/staff-access/:id', async (req: Request, res: Response) => {
  if (!['Owner', 'Super Admin'].includes(req.user!.jobRole)) {
    res.status(403).json({ error: 'Only the Account Owner can remove employee access' });
    return;
  }

  const id = String(req.params.id);
  const existing = await prisma.user.findFirst({
    where: {
      id,
      tenantId: req.user!.tenantId,
      jobRole: { notIn: ['Owner', 'Super Admin'] },
    },
  });
  if (!existing) {
    res.status(404).json({ error: 'Employee account not found' });
    return;
  }

  await prisma.user.delete({ where: { id: existing.id } });
  res.json({ deleted: true, id: existing.id });
});

// --- Owner Read-Only Employee Activity History (AuditLog) ---
customerPortalRouter.get('/activity-logs', async (req: Request, res: Response) => {
  if (!['Owner', 'Super Admin'].includes(req.user!.jobRole)) {
    res.status(403).json({ error: 'Only the Account Owner can view activity history' });
    return;
  }

  const logs = await prisma.auditLog.findMany({
    where: { tenantId: req.user!.tenantId },
    select: {
      id: true,
      userName: true,
      role: true,
      action: true,
      entity: true,
      entityId: true,
      reason: true,
      ip: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  res.json({ logs });
});
