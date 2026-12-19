import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import {
  authenticate,
  requirePermission,
  auditLogAction,
  idempotencyGuard,
} from '../../middleware/auth.js';

export const purchasesRouter = Router();
purchasesRouter.use(authenticate);

const createPoSchema = z.object({
  eventRef: z.string().min(1),
  vendor: z.string().min(2),
  itemSummary: z.string().min(2),
  orderedQty: z.coerce.number().positive(),
  poAmount: z.coerce.number().int().positive(),
  emergencyReason: z.string().optional(),
});

const grnSchema = z.object({
  deliveredQty: z.coerce.number().nonnegative(),
  acceptedQty: z.coerce.number().nonnegative(),
  rejectedQty: z.coerce.number().nonnegative().default(0),
});

const billSchema = z.object({
  billAmount: z.coerce.number().int().positive(),
  billPhotoUrl: z.string().url().optional(),
});

purchasesRouter.get('/', requirePermission('View'), async (req: Request, res: Response) => {
  const purchaseOrders = await prisma.purchaseOrder.findMany({
    where: { tenantId: req.user!.tenantId, archivedAt: null },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ purchaseOrders });
});

purchasesRouter.post('/', requirePermission('Create'), async (req: Request, res: Response) => {
  const parsed = createPoSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid PO payload', details: parsed.error.flatten() });
    return;
  }

  const count = await prisma.purchaseOrder.count({ where: { tenantId: req.user!.tenantId } });
  const po = await prisma.purchaseOrder.create({
    data: {
      tenantId: req.user!.tenantId,
      code: `PO-${String(count + 3001)}`,
      eventRef: parsed.data.eventRef,
      vendor: parsed.data.vendor,
      itemSummary: parsed.data.itemSummary,
      orderedQty: parsed.data.orderedQty,
      poAmount: parsed.data.poAmount,
      emergencyReason: parsed.data.emergencyReason,
      createdByUserId: req.user!.id,
      stage: 'PO Issued',
    },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'PO_ISSUED',
    entity: 'PurchaseOrder',
    entityId: po.id,
    newValue: po,
    ip: req.ip,
  });

  res.status(201).json({ purchaseOrder: po });
});

purchasesRouter.post('/:id/grn', requirePermission('Receive'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.purchaseOrder.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Purchase Order not found' });
    return;
  }

  // Segregation of duties: Creator cannot receive their own PO (unless Super Admin/Owner override)
  if (
    existing.createdByUserId === req.user!.id &&
    !['Super Admin', 'Owner'].includes(req.user!.jobRole)
  ) {
    res.status(403).json({
      error: 'Segregation of Duties violation: the user who issued this PO cannot record its GRN.',
    });
    return;
  }

  const parsed = grnSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid GRN payload', details: parsed.error.flatten() });
    return;
  }

  const updated = await prisma.purchaseOrder.update({
    where: { id: existing.id },
    data: {
      deliveredQty: parsed.data.deliveredQty,
      acceptedQty: parsed.data.acceptedQty,
      rejectedQty: parsed.data.rejectedQty,
      receivedByUserId: req.user!.id,
      stage: 'GRN Verified',
    },
  });

  res.json({ purchaseOrder: updated });
});

purchasesRouter.post('/:id/bill', requirePermission('Edit'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.purchaseOrder.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Purchase Order not found' });
    return;
  }

  if (existing.stage === 'PO Issued') {
    res.status(400).json({ error: '3-Way Match requires GRN verification before posting vendor bill' });
    return;
  }

  const parsed = billSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid bill payload', details: parsed.error.flatten() });
    return;
  }

  const variance = Math.abs(parsed.data.billAmount - existing.poAmount);
  const mismatch =
    variance > existing.poAmount * 0.05 || existing.acceptedQty < existing.orderedQty * 0.9;

  const updated = await prisma.purchaseOrder.update({
    where: { id: existing.id },
    data: {
      billAmount: parsed.data.billAmount,
      billPhotoUrl: parsed.data.billPhotoUrl,
      stage: mismatch ? 'Hold - Variance' : 'Matched & Ready',
    },
  });

  if (mismatch) {
    await prisma.approvalRequest.create({
      data: {
        tenantId: req.user!.tenantId,
        code: `APR-${Date.now().toString().slice(-5)}`,
        type: '3-Way Match Variance',
        reference: existing.code,
        amount: parsed.data.billAmount,
        requestedBy: req.user!.name,
        backupApprover: 'Accounts Manager',
        reason: `PO ₹${existing.poAmount} vs Bill ₹${parsed.data.billAmount}, Accepted ${existing.acceptedQty}/${existing.orderedQty}`,
      },
    });
  }

  res.json({ purchaseOrder: updated, mismatch });
});

purchasesRouter.post('/:id/pay', requirePermission('Pay'), idempotencyGuard(), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.purchaseOrder.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Purchase Order not found' });
    return;
  }

  if (existing.stage === 'Hold - Variance' || existing.stage === 'PO Issued' || existing.stage === 'GRN Verified') {
    res.status(403).json({
      error: `Payment blocked under 3-Way Match control. Current stage: ${existing.stage}`,
    });
    return;
  }

  if (
    existing.receivedByUserId === req.user!.id &&
    !['Super Admin', 'Owner'].includes(req.user!.jobRole)
  ) {
    res.status(403).json({
      error: 'Segregation of Duties violation: the GRN receiver cannot release payment.',
    });
    return;
  }

  if (existing.stage === 'Paid') {
    res.json({ purchaseOrder: existing, alreadyPaid: true });
    return;
  }

  const updated = await prisma.$transaction(async (tx) => {
    const paidPo = await tx.purchaseOrder.update({
      where: { id: existing.id },
      data: { stage: 'Paid', paidByUserId: req.user!.id },
    });
    await tx.ledgerEntry.create({
      data: {
        tenantId: req.user!.tenantId,
        type: 'Debit',
        party: existing.vendor,
        category: 'Vendor PO Settlement',
        amount: existing.billAmount || existing.poAmount,
        mode: 'Bank Transfer',
        reference: existing.code,
      },
    });
    return paidPo;
  });

  res.json({ purchaseOrder: updated });
});

// Outside Food Orders
purchasesRouter.get('/outside-food', requirePermission('View'), async (req: Request, res: Response) => {
  const orders = await prisma.outsideFoodOrder.findMany({
    where: { tenantId: req.user!.tenantId },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ outsideOrders: orders });
});

purchasesRouter.post('/outside-food', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    vendor: z.string().min(2),
    itemName: z.string().min(2),
    variant: z.string().default('Standard'),
    orderedQty: z.coerce.number().int().positive(),
    unitRate: z.coerce.number().positive(),
    eventRef: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid outside food order', details: parsed.error.flatten() });
    return;
  }

  const count = await prisma.outsideFoodOrder.count({ where: { tenantId: req.user!.tenantId } });
  const order = await prisma.outsideFoodOrder.create({
    data: {
      tenantId: req.user!.tenantId,
      code: `OUT-${String(count + 401)}`,
      ...parsed.data,
    },
  });
  res.status(201).json({ outsideOrder: order });
});

purchasesRouter.patch('/outside-food/:id', requirePermission('Edit'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.outsideFoodOrder.findFirst({
    where: { id, tenantId: req.user!.tenantId },
  });
  if (!existing) {
    res.status(404).json({ error: 'Outside food order not found' });
    return;
  }
  const updated = await prisma.outsideFoodOrder.update({
    where: { id: existing.id },
    data: {
      acceptedQty: typeof req.body?.acceptedQty === 'number' ? req.body.acceptedQty : existing.acceptedQty,
      status: typeof req.body?.status === 'string' ? req.body.status : existing.status,
    },
  });
  res.json({ outsideOrder: updated });
});
