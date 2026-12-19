import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import {
  authenticate,
  requirePermission,
  maskSensitiveFields,
  auditLogAction,
} from '../../middleware/auth.js';

export const staffRouter = Router();
staffRouter.use(authenticate);

const staffSchema = z.object({
  crmId: z.string().default('admin'),
  name: z.string().min(2),
  role: z.string().min(2),
  dept: z.string().min(2),
  baseSalary: z.coerce.number().int().positive(),
  isDaily: z.boolean().default(false),
  phone: z.string().min(6),
  bankAccount: z.string().min(4),
  status: z.enum(['Active', 'On Leave', 'Inactive']).default('Active'),
});

staffRouter.get('/', requirePermission('View'), async (req: Request, res: Response) => {
  const crmId = typeof req.query.crmId === 'string' ? req.query.crmId : undefined;
  const members = await prisma.staffMember.findMany({
    where: {
      tenantId: req.user!.tenantId,
      archivedAt: null,
      ...(crmId ? { crmId } : {}),
    },
    orderBy: { createdAt: 'desc' },
  });

  const masked = members.map((m) =>
    maskSensitiveFields(req.user!.jobRole, m, ['baseSalary', 'bankAccount'])
  );
  res.json({ staff: masked });
});

staffRouter.post('/', requirePermission('Create'), async (req: Request, res: Response) => {
  const parsed = staffSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid staff payload', details: parsed.error.flatten() });
    return;
  }

  const count = await prisma.staffMember.count({ where: { tenantId: req.user!.tenantId } });
  const member = await prisma.staffMember.create({
    data: {
      tenantId: req.user!.tenantId,
      code: `STF-${String(count + 101)}`,
      ...parsed.data,
    },
  });

  res.status(201).json({ staffMember: member });
});

staffRouter.patch('/:id', requirePermission('Edit'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.staffMember.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Staff member not found' });
    return;
  }

  const parsed = staffSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid staff update', details: parsed.error.flatten() });
    return;
  }

  const updated = await prisma.staffMember.update({
    where: { id: existing.id },
    data: parsed.data,
  });

  res.json({ staffMember: updated });
});

staffRouter.delete('/:id', requirePermission('Cancel'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.staffMember.findFirst({
    where: { id, tenantId: req.user!.tenantId, archivedAt: null },
  });
  if (!existing) {
    res.status(404).json({ error: 'Staff member not found' });
    return;
  }
  await prisma.staffMember.update({
    where: { id: existing.id },
    data: { archivedAt: new Date() },
  });
  res.json({ archived: true, id: existing.id });
});

// Attendance Logs
staffRouter.get('/attendance', requirePermission('View'), async (req: Request, res: Response) => {
  const crmId = typeof req.query.crmId === 'string' ? req.query.crmId : undefined;
  const date = typeof req.query.date === 'string' ? req.query.date : undefined;

  const logs = await prisma.attendanceLog.findMany({
    where: {
      tenantId: req.user!.tenantId,
      ...(crmId ? { crmId } : {}),
      ...(date ? { date } : {}),
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ attendance: logs });
});

staffRouter.post('/attendance', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    crmId: z.string().default('admin'),
    staffId: z.string().min(1),
    staffName: z.string().min(1),
    role: z.string().min(1),
    dept: z.string().min(1),
    date: z.string().min(8),
    inTime: z.string().min(1),
    outTime: z.string().min(1),
    dutyHours: z.coerce.number().min(0).default(9),
    status: z.enum(['Present', 'Half Day', 'Absent', 'Leave', 'Overtime']).default('Present'),
    overtimeHours: z.coerce.number().min(0).default(0),
    notes: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid attendance payload', details: parsed.error.flatten() });
    return;
  }

  const log = await prisma.attendanceLog.create({
    data: {
      tenantId: req.user!.tenantId,
      ...parsed.data,
    },
  });
  res.status(201).json({ attendanceLog: log });
});

// Salary Vouchers
staffRouter.get('/vouchers', requirePermission('View'), async (req: Request, res: Response) => {
  const crmId = typeof req.query.crmId === 'string' ? req.query.crmId : undefined;
  const month = typeof req.query.month === 'string' ? req.query.month : undefined;

  const vouchers = await prisma.salaryVoucher.findMany({
    where: {
      tenantId: req.user!.tenantId,
      ...(crmId ? { crmId } : {}),
      ...(month ? { month } : {}),
    },
    orderBy: { createdAt: 'desc' },
  });

  const masked = vouchers.map((v) =>
    maskSensitiveFields(req.user!.jobRole, v, ['baseSalary', 'netPayable', 'bankAccount'])
  );
  res.json({ vouchers: masked });
});

staffRouter.post('/vouchers', requirePermission('Create'), async (req: Request, res: Response) => {
  const schema = z.object({
    crmId: z.string().default('admin'),
    staffId: z.string().min(1),
    staffName: z.string().min(1),
    role: z.string().min(1),
    dept: z.string().min(1),
    month: z.string().min(4),
    baseSalary: z.coerce.number().int().positive(),
    dutyDays: z.coerce.number().int().min(0),
    totalDays: z.coerce.number().int().positive().default(26),
    overtimeBonus: z.coerce.number().int().min(0).default(0),
    advanceDeduction: z.coerce.number().int().min(0).default(0),
    bankAccount: z.string().min(4),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid salary voucher', details: parsed.error.flatten() });
    return;
  }

  const prorated = Math.round((parsed.data.baseSalary * parsed.data.dutyDays) / parsed.data.totalDays);
  const netPayable = Math.max(0, prorated + parsed.data.overtimeBonus - parsed.data.advanceDeduction);

  const voucher = await prisma.salaryVoucher.create({
    data: {
      tenantId: req.user!.tenantId,
      ...parsed.data,
      netPayable,
    },
  });

  res.status(201).json({ voucher });
});

staffRouter.post('/vouchers/:id/pay', requirePermission('Pay'), async (req: Request, res: Response) => {
const id = String(req.params.id);
  const existing = await prisma.salaryVoucher.findFirst({
    where: { id, tenantId: req.user!.tenantId },
  });
  if (!existing) {
    res.status(404).json({ error: 'Salary voucher not found' });
    return;
  }

  if (existing.locked) {
    res.status(403).json({ error: 'Salary voucher is locked and already settled' });
    return;
  }

  const updated = await prisma.salaryVoucher.update({
    where: { id: existing.id },
    data: { payoutStatus: 'Paid', locked: true },
  });

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'SALARY_PAID',
    entity: 'SalaryVoucher',
    entityId: existing.id,
    newValue: updated,
    ip: req.ip,
  });

  res.json({ voucher: updated });
});
