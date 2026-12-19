import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';

export const publicRouter = Router();

async function getDefaultTenantId(): Promise<string> {
  let tenant = await prisma.tenant.findFirst({ where: { slug: 'shelvi-codtech' } });
  if (!tenant) {
    tenant = await prisma.tenant.findFirst();
  }
  if (!tenant) {
    tenant = await prisma.tenant.create({
      data: {
        name: 'Shelvi & Codtech Hospitality Group',
        slug: 'shelvi-codtech',
        planId: 'enterprise',
      },
    });
  }
  return tenant.id;
}

const publicLeadSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  businessType: z.string().default('Hospitality & Food'),
  crmInterest: z.string().default('Catering CRM'),
  source: z.string().default('Website Inquiry'),
  note: z.string().optional(),
});

publicRouter.post('/leads', async (req: Request, res: Response) => {
  const parsed = publicLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid inquiry details', details: parsed.error.flatten() });
    return;
  }

  const tenantId = await getDefaultTenantId();
  const count = await prisma.lead.count({ where: { tenantId } });

  const lead = await prisma.lead.create({
    data: {
      tenantId,
      code: `LD-${String(count + 1001)}`,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      businessType: parsed.data.businessType,
      crmInterest: parsed.data.crmInterest,
      score: 'HOT',
      assignedTo: 'Sales Desk',
      source: parsed.data.source,
      slaDeadlineAt: new Date(Date.now() + 10 * 60 * 1000),
      notes: parsed.data.note
        ? [
            {
              id: `note-${Date.now()}`,
              text: parsed.data.note,
              author: parsed.data.name,
              createdAt: new Date().toISOString(),
            },
          ]
        : [],
    },
  });

  res.status(201).json({ success: true, leadCode: lead.code });
});

publicRouter.post('/coupons/validate', async (req: Request, res: Response) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  if (!code) {
    res.status(400).json({ error: 'Coupon code is required' });
    return;
  }

  const coupon = await prisma.coupon.findFirst({
    where: { code, active: true },
  });

  if (!coupon || coupon.usageCount >= coupon.maxUses) {
    res.status(404).json({ error: 'Invalid or expired coupon code' });
    return;
  }

  res.json({
    valid: true,
    code: coupon.code,
    discountPercent: coupon.discountPercent,
  });
});

publicRouter.get('/site-config', async (_req: Request, res: Response) => {
  const tenantId = await getDefaultTenantId();
  const record = await prisma.crmEntityRecord.findFirst({
    where: {
      tenantId,
      crmId: 'admin',
      moduleKey: 'site-config',
      archivedAt: null,
    },
  });
  res.json({ config: record?.data || null });
});
