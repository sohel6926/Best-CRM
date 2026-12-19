import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate, requirePermission, auditLogAction } from '../../middleware/auth.js';

export const approvalsRouter = Router();
approvalsRouter.use(authenticate);

approvalsRouter.get('/', requirePermission('View'), async (req: Request, res: Response) => {
  const approvals = await prisma.approvalRequest.findMany({
    where: { tenantId: req.user!.tenantId },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ approvals });
});

approvalsRouter.post('/', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    type: z.string().min(2),
    reference: z.string().min(1),
    amount: z.coerce.number().int().min(0),
    backupApprover: z.string().default('Owner'),
    reason: z.string().min(3),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid approval request', details: parsed.error.flatten() });
    return;
  }

  const count = await prisma.approvalRequest.count({ where: { tenantId: req.user!.tenantId } });
  const approval = await prisma.approvalRequest.create({
    data: {
      tenantId: req.user!.tenantId,
      code: `APR-${String(count + 501)}`,
      ...parsed.data,
      requestedBy: req.user!.name,
    },
  });
  res.status(201).json({ approval });
});

approvalsRouter.post('/:id/decide', requirePermission('Approve'), async (req: Request, res: Response) => {
  const schema = z.object({
    decision: z.enum(['Approved', 'Rejected']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid decision' });
    return;
  }

const id = String(req.params.id);
  const existing = await prisma.approvalRequest.findFirst({
    where: { id, tenantId: req.user!.tenantId },
  });
  if (!existing) {
    res.status(404).json({ error: 'Approval request not found' });
    return;
  }

  const updated = await prisma.approvalRequest.update({
    where: { id: existing.id },
    data: {
      status: parsed.data.decision,
      decidedBy: req.user!.name,
    },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: `APPROVAL_${parsed.data.decision.toUpperCase()}`,
    entity: 'ApprovalRequest',
    entityId: existing.id,
    newValue: updated,
    ip: req.ip,
  });

  res.json({ approval: updated });
});

// Accounting Periods & Month Lock
approvalsRouter.get('/periods', requirePermission('View'), async (req: Request, res: Response) => {
  const periods = await prisma.accountingPeriod.findMany({
    where: { tenantId: req.user!.tenantId },
    orderBy: { month: 'desc' },
  });
  res.json({ periods });
});

approvalsRouter.post('/periods/:month/lock', requirePermission('Approve'), async (req: Request, res: Response) => {
  const month = String(req.params.month);
  if (!/^\d{4}-\d{2}$/.test(month)) {
    res.status(400).json({ error: 'Month must be in YYYY-MM format' });
    return;
  }

  const period = await prisma.accountingPeriod.upsert({
    where: { tenantId_month: { tenantId: req.user!.tenantId, month } },
    update: { locked: true },
    create: { tenantId: req.user!.tenantId, month, locked: true },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'PERIOD_LOCKED',
    entity: 'AccountingPeriod',
    entityId: period.id,
    newValue: period,
    ip: req.ip,
  });

  res.json({ period });
});

approvalsRouter.post('/periods/:month/reopen', requirePermission('Reopen'), async (req: Request, res: Response) => {
  const month = String(req.params.month);
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';
  if (reason.length < 5) {
    res.status(400).json({ error: 'A valid reason (min 5 characters) is required to reopen a locked period' });
    return;
  }

  const period = await prisma.accountingPeriod.upsert({
    where: { tenantId_month: { tenantId: req.user!.tenantId, month } },
    update: { locked: false },
    create: { tenantId: req.user!.tenantId, month, locked: false },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'PERIOD_REOPENED',
    entity: 'AccountingPeriod',
    entityId: period.id,
    reason,
    newValue: period,
    ip: req.ip,
  });

  res.json({ period });
});
