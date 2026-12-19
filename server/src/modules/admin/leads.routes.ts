import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate, requirePermission, auditLogAction } from '../../middleware/auth.js';

export const leadsRouter = Router();
leadsRouter.use(authenticate);

const createLeadSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  businessType: z.string().min(1),
  crmInterest: z.string().min(1),
  score: z.enum(['HOT', 'WARM', 'COLD']).default('HOT'),
  assignedTo: z.string().default('Unassigned'),
  source: z.string().default('Manual Entry'),
  nextFollowUpAt: z.string().datetime().optional(),
});

const updateLeadSchema = z.object({
  status: z.enum(['new', 'contacted', 'qualified', 'proposal', 'won', 'lost']).optional(),
  score: z.enum(['HOT', 'WARM', 'COLD']).optional(),
  assignedTo: z.string().optional(),
  nextFollowUpAt: z.string().datetime().nullable().optional(),
  lostReason: z.string().optional(),
  note: z.string().optional(),
});

leadsRouter.get('/', requirePermission('View'), async (req: Request, res: Response) => {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const leads = await prisma.lead.findMany({
    where: {
      tenantId: req.user!.tenantId,
      archivedAt: null,
      ...(status ? { status } : {}),
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ leads });
});

leadsRouter.post('/', requirePermission('Create'), async (req: Request, res: Response) => {
  const parsed = createLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid lead payload', details: parsed.error.flatten() });
    return;
  }

  const count = await prisma.lead.count({ where: { tenantId: req.user!.tenantId } });
  const code = `LD-${String(count + 1001)}`;
  const slaDeadlineAt = new Date(Date.now() + 10 * 60 * 1000);

  const lead = await prisma.lead.create({
    data: {
      tenantId: req.user!.tenantId,
      code,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      businessType: parsed.data.businessType,
      crmInterest: parsed.data.crmInterest,
      score: parsed.data.score,
      assignedTo: parsed.data.assignedTo,
      source: parsed.data.source,
      nextFollowUpAt: parsed.data.nextFollowUpAt ? new Date(parsed.data.nextFollowUpAt) : null,
      slaDeadlineAt,
    },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'LEAD_CREATED',
    entity: 'Lead',
    entityId: lead.id,
    newValue: lead,
    ip: req.ip,
  });

  res.status(201).json({ lead });
});

leadsRouter.patch('/:id', requirePermission('Edit'), async (req: Request, res: Response) => {
  const parsed = updateLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid lead update', details: parsed.error.flatten() });
    return;
  }

const id = String(req.params.id);
  const existing = await prisma.lead.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Lead not found' });
    return;
  }

  if (parsed.data.status === 'lost' && (!parsed.data.lostReason || parsed.data.lostReason.trim().length < 3)) {
    res.status(400).json({ error: 'A mandatory lostReason (min 3 characters) is required when marking a lead as lost' });
    return;
  }

  const currentNotes = Array.isArray(existing.notes) ? existing.notes : [];
  const nextNotes = parsed.data.note
    ? [
        ...currentNotes,
        {
          id: `note-${Date.now()}`,
          text: parsed.data.note,
          author: req.user!.name,
          createdAt: new Date().toISOString(),
        },
      ]
    : currentNotes;

  const updated = await prisma.lead.update({
    where: { id: existing.id },
    data: {
      status: parsed.data.status ?? existing.status,
      score: parsed.data.score ?? existing.score,
      assignedTo: parsed.data.assignedTo ?? existing.assignedTo,
      lostReason: parsed.data.lostReason ?? existing.lostReason,
      nextFollowUpAt:
        parsed.data.nextFollowUpAt === undefined
          ? existing.nextFollowUpAt
          : parsed.data.nextFollowUpAt
          ? new Date(parsed.data.nextFollowUpAt)
          : null,
      notes: nextNotes as object,
    },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'LEAD_UPDATED',
    entity: 'Lead',
    entityId: updated.id,
    oldValue: existing,
    newValue: updated,
    ip: req.ip,
  });

  res.json({ lead: updated });
});

leadsRouter.delete('/:id', requirePermission('Cancel'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.lead.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Lead not found' });
    return;
  }

  await prisma.lead.update({
    where: { id: existing.id },
    data: { archivedAt: new Date() },
  });

  res.json({ archived: true, id: existing.id });
});
