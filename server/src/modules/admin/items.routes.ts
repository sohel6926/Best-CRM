import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import {
  authenticate,
  requirePermission,
  maskSensitiveFields,
  auditLogAction,
} from '../../middleware/auth.js';

export const itemsRouter = Router();
itemsRouter.use(authenticate);

const itemSchema = z.object({
  name: z.string().min(2),
  aliases: z.array(z.string()).default([]),
  folder: z.string().min(1),
  baseUom: z.string().default('kg'),
  packUom: z.string().default('Bag'),
  conversionFactor: z.coerce.number().int().positive().default(25),
  location: z.string().min(1),
  currentStock: z.coerce.number().min(0).default(0),
  batchNo: z.string().optional(),
  expiryDate: z.string().datetime().optional(),
  quarantined: z.boolean().default(false),
  lastPrice: z.coerce.number().min(0).default(0),
});

const movementSchema = z.object({
  itemId: z.string().min(1),
  itemName: z.string().optional(),
  unit: z.string().optional(),
  folder: z.string().optional(),
  initialStock: z.coerce.number().min(0).optional(),
  type: z.enum(['Opening', 'GRN', 'Issue', 'Return', 'Waste', 'Adjust']),
  qty: z.coerce.number().positive(),
  wasteReason: z.string().optional(),
  reference: z.string().min(1),
  evidenceUrl: z.string().url().optional(),
});

itemsRouter.get('/', requirePermission('View'), async (req: Request, res: Response) => {
  const items = await prisma.itemMaster.findMany({
    where: { tenantId: req.user!.tenantId, archivedAt: null },
    orderBy: { name: 'asc' },
  });

  const masked = items.map((item) =>
    maskSensitiveFields(req.user!.jobRole, item, ['lastPrice'])
  );
  res.json({ items: masked });
});

itemsRouter.post('/', requirePermission('Create'), async (req: Request, res: Response) => {
  const parsed = itemSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid item payload', details: parsed.error.flatten() });
    return;
  }

  const count = await prisma.itemMaster.count({ where: { tenantId: req.user!.tenantId } });
  const item = await prisma.itemMaster.create({
    data: {
      tenantId: req.user!.tenantId,
      code: `ITM-${String(count + 101)}`,
      name: parsed.data.name,
      aliases: parsed.data.aliases as object,
      folder: parsed.data.folder,
      baseUom: parsed.data.baseUom,
      packUom: parsed.data.packUom,
      conversionFactor: parsed.data.conversionFactor,
      location: parsed.data.location,
      currentStock: parsed.data.currentStock,
      batchNo: parsed.data.batchNo,
      expiryDate: parsed.data.expiryDate ? new Date(parsed.data.expiryDate) : null,
      quarantined: parsed.data.quarantined,
      lastPrice: parsed.data.lastPrice,
    },
  });

  if (parsed.data.currentStock > 0) {
    await prisma.stockMovement.create({
      data: {
        tenantId: req.user!.tenantId,
        itemId: item.id,
        type: 'Opening',
        qty: parsed.data.currentStock,
        reference: 'Initial Opening Balance',
        createdBy: req.user!.name,
      },
    });
  }

  res.status(201).json({ item });
});

itemsRouter.patch('/:id', requirePermission('Edit'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.itemMaster.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Item not found' });
    return;
  }

  if ('currentStock' in req.body) {
    res.status(400).json({
      error: 'Direct stock overwrite is prohibited. Use /api/admin/items/movements to record stock changes.',
    });
    return;
  }

  const parsed = itemSchema.omit({ currentStock: true }).partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid item update', details: parsed.error.flatten() });
    return;
  }

  const updated = await prisma.itemMaster.update({
    where: { id: existing.id },
    data: {
      ...parsed.data,
      aliases: parsed.data.aliases ? (parsed.data.aliases as object) : undefined,
      expiryDate: parsed.data.expiryDate ? new Date(parsed.data.expiryDate) : undefined,
    },
  });

  res.json({ item: updated });
});

itemsRouter.get('/movements', requirePermission('View'), async (req: Request, res: Response) => {
  const movements = await prisma.stockMovement.findMany({
    where: { tenantId: req.user!.tenantId },
    include: { item: { select: { name: true, code: true, baseUom: true } } },
    orderBy: { createdAt: 'desc' },
    take: 250,
  });
  res.json({ movements });
});

itemsRouter.post('/movements', requirePermission('Issue'), async (req: Request, res: Response) => {
  const parsed = movementSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid stock movement payload', details: parsed.error.flatten() });
    return;
  }

  let item = await prisma.itemMaster.findFirst({
    where: {
      tenantId: req.user!.tenantId,
      archivedAt: null,
      OR: [
        { id: parsed.data.itemId },
        ...(parsed.data.itemName ? [{ name: parsed.data.itemName }] : []),
      ],
    },
  });

  if (!item && parsed.data.itemName) {
    const count = await prisma.itemMaster.count({ where: { tenantId: req.user!.tenantId } });
    item = await prisma.itemMaster.create({
      data: {
        tenantId: req.user!.tenantId,
        code: `ITM-${String(count + 101)}`,
        name: parsed.data.itemName,
        folder: parsed.data.folder || 'General',
        baseUom: parsed.data.unit || 'kg',
        location: 'Main Store',
        currentStock: parsed.data.initialStock ?? 0,
      },
    });
  }

  if (!item) {
    res.status(404).json({ error: 'Item not found' });
    return;
  }

  // FEFO / Quarantine Lock
  if (parsed.data.type === 'Issue') {
    if (item.quarantined) {
      res.status(403).json({ error: `Item ${item.name} is quarantined and cannot be issued` });
      return;
    }
    if (item.expiryDate && item.expiryDate < new Date()) {
      res.status(403).json({ error: `Batch ${item.batchNo || item.code} is expired and locked under FEFO policy` });
      return;
    }
    if (item.currentStock < parsed.data.qty) {
      res.status(400).json({ error: `Insufficient stock for ${item.name} (available: ${item.currentStock} ${item.baseUom})` });
      return;
    }
  }

  if (parsed.data.type === 'Waste' && !parsed.data.wasteReason) {
    res.status(400).json({ error: 'wasteReason is mandatory when logging Waste movements' });
    return;
  }

  const delta =
    parsed.data.type === 'Issue' || parsed.data.type === 'Waste'
      ? -parsed.data.qty
      : parsed.data.qty;

  const result = await prisma.$transaction(async (tx) => {
    const movement = await tx.stockMovement.create({
      data: {
        tenantId: req.user!.tenantId,
        itemId: item.id,
        type: parsed.data.type,
        qty: parsed.data.qty,
        wasteReason: parsed.data.wasteReason,
        reference: parsed.data.reference,
        evidenceUrl: parsed.data.evidenceUrl,
        createdBy: req.user!.name,
      },
    });
    const updatedItem = await tx.itemMaster.update({
      where: { id: item.id },
      data: { currentStock: Math.max(0, item.currentStock + delta) },
    });
    return { movement, updatedItem };
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: `STOCK_${parsed.data.type.toUpperCase()}`,
    entity: 'ItemMaster',
    entityId: item.id,
    newValue: result.movement,
    ip: req.ip,
  });

  res.status(201).json(result);
});

itemsRouter.delete('/:id', requirePermission('Cancel'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.itemMaster.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Item not found' });
    return;
  }
  await prisma.itemMaster.update({
    where: { id: existing.id },
    data: { archivedAt: new Date() },
  });
  res.json({ archived: true, id: existing.id });
});
