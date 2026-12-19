import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate } from '../../middleware/auth.js';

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
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      planId: true,
      billingCycle: true,
      crmId: true,
      status: true,
      createdAt: true,
    },
  });

  if (!user) {
    res.status(404).json({ error: 'Account not found' });
    return;
  }

  res.json({ subscription: user });
});

customerPortalRouter.get('/tickets', async (req: Request, res: Response) => {
  const tickets = await prisma.supportTicket.findMany({
    where: {
      tenantId: req.user!.tenantId,
      userEmail: req.user!.email,
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json({ tickets });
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
