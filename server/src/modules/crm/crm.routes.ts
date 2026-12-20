import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { authenticate, requirePermission, auditLogAction } from '../../middleware/auth.js';

export const crmRouter = Router();
crmRouter.use(authenticate);

export const ALLOWED_CRM_IDS = new Set([
  'catering-crm',
  'hotel-crm',
  'hostel-crm',
  'lunch-box-crm',
  'cloud-kitchen-crm',
  'pickles-sales-crm',
  'bakery-canteen-crm',
]);

const recordSchema = z.object({
  code: z.string().optional(),
  status: z.string().default('Active'),
  data: z.record(z.any()),
  mediaUrls: z.array(z.string().url()).default([]),
});

async function hasCrmSubscription(req: Request, crmId: string, moduleKey?: string): Promise<boolean> {
  if (req.user!.jobRole === 'Super Admin') {
    return true;
  }

  // Enforce page/module-level access for non-Owner employees
  if (
    moduleKey &&
    req.user!.jobRole !== 'Owner' &&
    Array.isArray(req.user!.allowedModules) &&
    req.user!.allowedModules.length > 0 &&
    !req.user!.allowedModules.includes('all') &&
    !req.user!.allowedModules.includes(moduleKey)
  ) {
    return false;
  }

  const sub = await prisma.crmEntityRecord.findFirst({
    where: {
      tenantId: req.user!.tenantId,
      crmId,
      moduleKey: 'subscription',
      status: 'Active',
      archivedAt: null,
    },
  });
  if (sub) {
    const d = sub.data as Record<string, unknown>;
    const endDate = typeof d?.endDate === 'string' ? new Date(d.endDate) : null;
    if (endDate && !Number.isNaN(endDate.getTime()) && endDate <= new Date()) {
      await prisma.crmEntityRecord.update({
        where: { id: sub.id },
        data: { status: 'Expired' },
      });
      return false;
    }
    return true;
  }

  return req.user!.crmId === crmId;
}

crmRouter.get('/:crmId/:moduleKey', requirePermission('View'), async (req: Request, res: Response) => {
  const crmId = String(req.params.crmId);
  const moduleKey = String(req.params.moduleKey);
  if (!ALLOWED_CRM_IDS.has(crmId)) {
    res.status(400).json({ error: `Unsupported CRM identifier: ${crmId}` });
    return;
  }
  if (!(await hasCrmSubscription(req, crmId, moduleKey))) {
    res.status(403).json({ error: `Active subscription required for ${crmId}` });
    return;
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    prisma.crmEntityRecord.findMany({
      where: {
        tenantId: req.user!.tenantId,
        crmId,
        moduleKey,
        archivedAt: null,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.crmEntityRecord.count({
      where: {
        tenantId: req.user!.tenantId,
        crmId,
        moduleKey,
        archivedAt: null,
      },
    }),
  ]);

  res.json({
    records,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

crmRouter.post('/:crmId/:moduleKey', requirePermission('Create'), async (req: Request, res: Response) => {
  const crmId = String(req.params.crmId);
  const moduleKey = String(req.params.moduleKey);
  if (!ALLOWED_CRM_IDS.has(crmId)) {
    res.status(400).json({ error: `Unsupported CRM identifier: ${crmId}` });
    return;
  }
  if (!(await hasCrmSubscription(req, crmId, moduleKey))) {
    res.status(403).json({ error: `Active subscription required for ${crmId}` });
    return;
  }

  const parsed = recordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid CRM record payload', details: parsed.error.flatten() });
    return;
  }

  // Catering Event Venue/Slot Date-Clash Guard
  if (crmId === 'catering-crm' && moduleKey === 'events') {
    const eventDate = parsed.data.data?.eventDate;
    const venue = parsed.data.data?.venue;
    const slot = parsed.data.data?.slot;
    if (eventDate && venue && slot) {
      const existingEvents = await prisma.crmEntityRecord.findMany({
        where: {
          tenantId: req.user!.tenantId,
          crmId,
          moduleKey,
          archivedAt: null,
          status: { not: 'Cancelled' },
        },
      });
      const clash = existingEvents.find((ev) => {
        const d = ev.data as Record<string, unknown>;
        return d?.eventDate === eventDate && d?.venue === venue && d?.slot === slot;
      });
      if (clash) {
        res.status(409).json({
          error: `Date/Slot Clash detected: ${venue} is already booked on ${eventDate} (${slot}) under ${clash.code}.`,
        });
        return;
      }
    }
  }

  const count = await prisma.crmEntityRecord.count({
    where: { tenantId: req.user!.tenantId, crmId, moduleKey },
  });
  const prefix = moduleKey.slice(0, 3).toUpperCase();
  const code = parsed.data.code || `${prefix}-${String(count + 101)}`;

  const record = await prisma.crmEntityRecord.create({
    data: {
      tenantId: req.user!.tenantId,
      crmId,
      moduleKey,
      code,
      status: parsed.data.status,
      data: parsed.data.data as object,
      mediaUrls: parsed.data.mediaUrls as object,
    },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: `CRM_${crmId.toUpperCase()}_${moduleKey.toUpperCase()}_CREATED`,
    entity: 'CrmEntityRecord',
    entityId: record.id,
    newValue: record,
    ip: req.ip,
  });

  res.status(201).json({ record });
});

crmRouter.patch('/:crmId/:moduleKey/:id', requirePermission('Edit'), async (req: Request, res: Response) => {
  const crmId = String(req.params.crmId);
  const moduleKey = String(req.params.moduleKey);
  const id = String(req.params.id);
  const existing = await prisma.crmEntityRecord.findFirst({
    where: {
      id,
      tenantId: req.user!.tenantId,
      crmId,
      moduleKey,
      archivedAt: null,
    },
  });
  if (!existing) {
    res.status(404).json({ error: 'Record not found' });
    return;
  }

  const parsed = recordSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid CRM record update', details: parsed.error.flatten() });
    return;
  }

  const mergedData =
    parsed.data.data && typeof existing.data === 'object' && existing.data !== null
      ? { ...(existing.data as Record<string, unknown>), ...parsed.data.data }
      : parsed.data.data ?? existing.data;

  const updated = await prisma.crmEntityRecord.update({
    where: { id: existing.id },
    data: {
      status: parsed.data.status ?? existing.status,
      data: mergedData as object,
      mediaUrls: (parsed.data.mediaUrls ?? existing.mediaUrls) as object,
    },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: `CRM_${crmId.toUpperCase()}_${moduleKey.toUpperCase()}_UPDATED`,
    entity: 'CrmEntityRecord',
    entityId: updated.id,
    oldValue: existing,
    newValue: updated,
    ip: req.ip,
  });

  res.json({ record: updated });
});

crmRouter.delete('/:crmId/:moduleKey/:id', requirePermission('Cancel'), async (req: Request, res: Response) => {
  const crmId = String(req.params.crmId);
  const moduleKey = String(req.params.moduleKey);
  const id = String(req.params.id);
  const existing = await prisma.crmEntityRecord.findFirst({
    where: {
      id,
      tenantId: req.user!.tenantId,
      crmId,
      moduleKey,
      archivedAt: null,
    },
  });
  if (!existing) {
    res.status(404).json({ error: 'Record not found' });
    return;
  }

  await prisma.crmEntityRecord.update({
    where: { id: existing.id },
    data: { archivedAt: new Date() },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: `CRM_${crmId.toUpperCase()}_${moduleKey.toUpperCase()}_ARCHIVED`,
    entity: 'CrmEntityRecord',
    entityId: existing.id,
    ip: req.ip,
  });

  res.json({ archived: true, id: existing.id });
});
