import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import {
  authenticate,
  requirePermission,
  maskSensitiveFields,
  auditLogAction,
} from '../../middleware/auth.js';

export const quotationsRouter = Router();
quotationsRouter.use(authenticate);

const quoteSchema = z.object({
  clientName: z.string().min(2),
  phone: z.string().min(6),
  businessOrEvent: z.string().min(2),
  itemsOrScope: z.string().min(2),
  totalGuestsOrUnits: z.coerce.number().int().positive(),
  ratePerUnit: z.coerce.number().int().positive(),
  gstRatePercent: z.coerce.number().min(0).max(28).default(5),
  estimatedMarginPercent: z.coerce.number().min(0).max(100),
  validDays: z.coerce.number().int().positive().default(14),
});

quotationsRouter.get('/', requirePermission('View'), async (req: Request, res: Response) => {
  const quotes = await prisma.quotation.findMany({
    where: { tenantId: req.user!.tenantId, archivedAt: null },
    orderBy: { createdAt: 'desc' },
  });

  const masked = quotes.map((q) =>
    maskSensitiveFields(req.user!.jobRole, q, ['estimatedMarginPercent'])
  );
  res.json({ quotations: masked });
});

quotationsRouter.post('/', requirePermission('Create'), async (req: Request, res: Response) => {
  const parsed = quoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid quotation payload', details: parsed.error.flatten() });
    return;
  }

  const subtotal = parsed.data.totalGuestsOrUnits * parsed.data.ratePerUnit;
  const gstAmount = Math.round((subtotal * parsed.data.gstRatePercent) / 100);
  const totalQuoteAmount = subtotal + gstAmount;
  const requiresOwnerApproval = parsed.data.estimatedMarginPercent < 18;

  const count = await prisma.quotation.count({ where: { tenantId: req.user!.tenantId } });
  const quotation = await prisma.quotation.create({
    data: {
      tenantId: req.user!.tenantId,
      code: `QT-${String(count + 2001)}`,
      version: 1,
      clientName: parsed.data.clientName,
      phone: parsed.data.phone,
      businessOrEvent: parsed.data.businessOrEvent,
      itemsOrScope: parsed.data.itemsOrScope,
      totalGuestsOrUnits: parsed.data.totalGuestsOrUnits,
      ratePerUnit: parsed.data.ratePerUnit,
      subtotal,
      gstAmount,
      totalQuoteAmount,
      estimatedMarginPercent: parsed.data.estimatedMarginPercent,
      requiresOwnerApproval,
      status: requiresOwnerApproval ? 'Pending Approval' : 'Sent',
      validUntil: new Date(Date.now() + parsed.data.validDays * 86400 * 1000),
    },
  });

  if (requiresOwnerApproval) {
    await prisma.approvalRequest.create({
      data: {
        tenantId: req.user!.tenantId,
        code: `APR-${Date.now().toString().slice(-5)}`,
        type: 'Low Margin Quote',
        reference: quotation.code,
        amount: totalQuoteAmount,
        requestedBy: req.user!.name,
        backupApprover: 'Owner',
        reason: `Quote margin ${parsed.data.estimatedMarginPercent}% is below 18% floor`,
      },
    });
  }

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'QUOTATION_CREATED',
    entity: 'Quotation',
    entityId: quotation.id,
    newValue: quotation,
    ip: req.ip,
  });

  res.status(201).json({ quotation });
});

quotationsRouter.post('/:id/revise', requirePermission('Edit'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.quotation.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Quotation not found' });
    return;
  }

  const parsed = quoteSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid revision payload', details: parsed.error.flatten() });
    return;
  }

  const totalGuestsOrUnits = parsed.data.totalGuestsOrUnits ?? existing.totalGuestsOrUnits;
  const ratePerUnit = parsed.data.ratePerUnit ?? existing.ratePerUnit;
  const estimatedMarginPercent = parsed.data.estimatedMarginPercent ?? existing.estimatedMarginPercent;
  const subtotal = totalGuestsOrUnits * ratePerUnit;
  const gstAmount = Math.round(subtotal * 0.05);
  const totalQuoteAmount = subtotal + gstAmount;
  const requiresOwnerApproval = estimatedMarginPercent < 18;

  const revised = await prisma.quotation.create({
    data: {
      tenantId: req.user!.tenantId,
      code: existing.code,
      version: existing.version + 1,
      clientName: parsed.data.clientName ?? existing.clientName,
      phone: parsed.data.phone ?? existing.phone,
      businessOrEvent: parsed.data.businessOrEvent ?? existing.businessOrEvent,
      itemsOrScope: parsed.data.itemsOrScope ?? existing.itemsOrScope,
      totalGuestsOrUnits,
      ratePerUnit,
      subtotal,
      gstAmount,
      totalQuoteAmount,
      estimatedMarginPercent,
      requiresOwnerApproval,
      status: requiresOwnerApproval ? 'Pending Approval' : 'Sent',
      validUntil: existing.validUntil,
    },
  });

  res.status(201).json({ quotation: revised });
});

quotationsRouter.post('/:id/accept', requirePermission('Edit'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.quotation.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Quotation not found' });
    return;
  }

  if (existing.requiresOwnerApproval && existing.status === 'Pending Approval') {
    res.status(403).json({ error: 'Quotation requires Owner/GM margin approval before acceptance' });
    return;
  }

  const acceptedMeta = typeof req.body?.acceptedMeta === 'string'
    ? req.body.acceptedMeta
    : `Accepted digitally by ${req.user!.name} on ${new Date().toISOString()}`;

  const updated = await prisma.quotation.update({
    where: { id: existing.id },
    data: { status: 'Accepted', acceptedMeta },
  });

  res.json({ quotation: updated });
});

quotationsRouter.delete('/:id', requirePermission('Cancel'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.quotation.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Quotation not found' });
    return;
  }
  await prisma.quotation.update({
    where: { id: existing.id },
    data: { archivedAt: new Date() },
  });
  res.json({ archived: true, id: existing.id });
});
