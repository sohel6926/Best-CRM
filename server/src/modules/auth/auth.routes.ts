import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { authenticate, auditLogAction, AuthUser, JobRole } from '../../middleware/auth.js';
import { generateAndSendEmailOtp, verifyEmailOtp } from './otp.service.js';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(6),
  businessName: z.string().optional(),
  crmId: z.string().optional(),
  planId: z.string().default('professional'),
  billingCycle: z.enum(['monthly', 'annual']).default('monthly'),
});

function signAccessToken(user: AuthUser): string {
  return jwt.sign(user, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

async function issueSession(user: {
  id: string;
  tenantId: string;
  email: string;
  name: string;
  jobRole: string;
  crmId: string | null;
  planId: string;
  billingCycle: string;
  businessName: string | null;
  allowedModules?: unknown;
}, res: Response) {
  const allowedModules = Array.isArray(user.allowedModules)
    ? (user.allowedModules as string[])
    : null;

  const payload: AuthUser = {
    id: user.id,
    tenantId: user.tenantId,
    email: user.email,
    name: user.name,
    jobRole: user.jobRole as JobRole,
    crmId: user.crmId,
    allowedModules,
  };

  const accessToken = signAccessToken(payload);
  const rawRefresh = crypto.randomBytes(48).toString('hex');
  const expiresAt = new Date(Date.now() + env.JWT_REFRESH_EXPIRES_DAYS * 86400 * 1000);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(rawRefresh),
      expiresAt,
    },
  });

  res.cookie('bestcrm_refresh', rawRefresh, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    expires: expiresAt,
    path: '/api/auth',
  });

  return {
    accessToken,
    refreshToken: rawRefresh,
    user: {
      id: user.id,
      tenantId: user.tenantId,
      name: user.name,
      email: user.email,
      jobRole: user.jobRole,
      crmId: user.crmId,
      planId: user.planId,
      billingCycle: user.billingCycle,
      businessName: user.businessName,
      allowedModules,
    },
  };
}

authRouter.post('/login', async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid login payload', details: parsed.error.flatten() });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });

  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  if (user.status !== 'active') {
    res.status(403).json({ error: 'Account is suspended or inactive' });
    return;
  }

  const session = await issueSession(user, res);
  await auditLogAction({
    tenantId: user.tenantId,
    userId: user.id,
    userName: user.name,
    role: user.jobRole,
    action: 'USER_LOGIN',
    entity: 'User',
    entityId: user.id,
    ip: req.ip,
  });

  res.json(session);
});

authRouter.post('/register', async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid registration payload', details: parsed.error.flatten() });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  const slugBase = (parsed.data.businessName || parsed.data.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const slug = `${slugBase || 'tenant'}-${Date.now().toString(36)}`;

  const tenant = await prisma.tenant.create({
    data: {
      name: parsed.data.businessName || `${parsed.data.name} Workspace`,
      slug,
      planId: parsed.data.planId,
    },
  });

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      name: parsed.data.name,
      email,
      phone: parsed.data.phone,
      passwordHash,
      jobRole: 'Owner',
      businessName: parsed.data.businessName,
      crmId: parsed.data.crmId || 'catering-crm',
      planId: parsed.data.planId,
      billingCycle: parsed.data.billingCycle,
    },
  });

  const session = await issueSession(user, res);
  await auditLogAction({
    tenantId: tenant.id,
    userId: user.id,
    userName: user.name,
    role: user.jobRole,
    action: 'TENANT_REGISTERED',
    entity: 'Tenant',
    entityId: tenant.id,
    ip: req.ip,
  });

  res.status(201).json(session);
});

authRouter.post('/refresh', async (req: Request, res: Response) => {
  const rawToken =
    (req.cookies?.bestcrm_refresh as string | undefined) ||
    (req.body?.refreshToken as string | undefined);

  if (!rawToken) {
    res.status(401).json({ error: 'Refresh token missing' });
    return;
  }

  const tokenHash = hashToken(rawToken);
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    res.status(401).json({ error: 'Refresh token is invalid or expired' });
    return;
  }

  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  const session = await issueSession(stored.user, res);
  res.json(session);
});

authRouter.post('/logout', async (req: Request, res: Response) => {
  const rawToken =
    (req.cookies?.bestcrm_refresh as string | undefined) ||
    (req.body?.refreshToken as string | undefined);

  if (rawToken) {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(rawToken) },
      data: { revokedAt: new Date() },
    });
  }

  res.clearCookie('bestcrm_refresh', { path: '/api/auth' });
  res.json({ success: true });
});

authRouter.get('/me', authenticate, async (req: Request, res: Response) => {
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
      avatarUrl: true,
      allowedModules: true,
    },
  });

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json({ user });
});

authRouter.post('/otp/request', async (req: Request, res: Response) => {
  const schema = z.object({
    email: z.string().email('Please enter a valid email address'),
    purpose: z.enum(['register', 'login']).default('register'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address' });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true },
  });

  if (parsed.data.purpose === 'register' && existingUser) {
    res.status(409).json({
      error: 'An account with this Email ID already exists. Please switch to the Sign In tab.',
    });
    return;
  }

  await generateAndSendEmailOtp(email);
  res.json({
    sent: true,
    email,
    isRegistered: Boolean(existingUser),
    message: 'Verification OTP sent to your email address.',
  });
});

authRouter.post('/otp/verify', async (req: Request, res: Response) => {
  const schema = z.object({
    email: z.string().email(),
    otp: z.string().length(6, 'Enter the 6-digit OTP'),
    password: z.string().min(6, 'Password must be at least 6 characters').optional(),
    name: z.string().min(2).optional(),
    phone: z.string().regex(/^\d{10}$/, 'Mobile number must be exactly 10 digits').optional(),
    businessName: z.string().optional(),
    crmId: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid OTP verification payload', details: parsed.error.flatten() });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();
  const valid = await verifyEmailOtp(email, parsed.data.otp);
  if (!valid) {
    res.status(401).json({ error: 'Invalid or expired OTP. Please request a new code.' });
    return;
  }

  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    if (!parsed.data.phone || !/^\d{10}$/.test(parsed.data.phone.trim())) {
      res.status(400).json({ error: 'A valid 10-digit mobile number is required to complete registration.' });
      return;
    }
    if (!parsed.data.password || parsed.data.password.length < 6) {
      res.status(400).json({ error: 'Please create a password (minimum 6 characters).' });
      return;
    }

    const displayName = parsed.data.name?.trim() || email.split('@')[0];
    const slugBase = (parsed.data.businessName || displayName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${slugBase || 'tenant'}-${Date.now().toString(36)}`;

    const tenant = await prisma.tenant.create({
      data: {
        name: parsed.data.businessName?.trim() || `${displayName} Workspace`,
        slug,
        planId: 'starter',
      },
    });

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    user = await prisma.user.create({
      data: {
        tenantId: tenant.id,
        name: displayName,
        email,
        phone: parsed.data.phone.trim(),
        passwordHash,
        jobRole: 'Owner',
        businessName: parsed.data.businessName?.trim() || `${displayName} Business`,
        crmId: parsed.data.crmId || 'catering-crm',
        planId: 'starter',
        billingCycle: 'monthly',
      },
    });

    await auditLogAction({
      tenantId: tenant.id,
      userId: user.id,
      userName: user.name,
      role: user.jobRole,
      action: 'CUSTOMER_OTP_REGISTERED',
      entity: 'User',
      entityId: user.id,
      ip: req.ip,
    });
  } else {
    if (parsed.data.phone && !user.phone) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { phone: parsed.data.phone.trim() },
      });
    }
    await auditLogAction({
      tenantId: user.tenantId,
      userId: user.id,
      userName: user.name,
      role: user.jobRole,
      action: 'CUSTOMER_OTP_LOGIN',
      entity: 'User',
      entityId: user.id,
      ip: req.ip,
    });
  }

  const session = await issueSession(user, res);
  res.json(session);
});

authRouter.post('/forgot-password', async (req: Request, res: Response) => {
  const schema = z.object({
    email: z.string().email(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address' });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email } });

  if (user && user.status === 'active') {
    await generateAndSendEmailOtp(user.email);
  }

  res.json({
    sent: true,
    message: 'If an account exists for that email, a 6-digit verification code has been sent.',
  });
});

authRouter.post('/reset-password', async (req: Request, res: Response) => {
  const schema = z.object({
    email: z.string().email(),
    otp: z.string().trim().length(6),
    newPassword: z.string().min(6),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a valid email, 6-digit OTP, and password (min 6 characters).' });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();
  const isValidOtp = await verifyEmailOtp(email, parsed.data.otp);
  if (!isValidOtp) {
    res.status(400).json({ error: 'Invalid or expired verification code' });
    return;
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    res.status(404).json({ error: 'Account not found for this email' });
    return;
  }

  if (user.status !== 'active') {
    res.status(403).json({ error: 'Account is suspended or inactive' });
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    }),
    prisma.refreshToken.deleteMany({
      where: { userId: user.id },
    }),
  ]);

  await auditLogAction({
    tenantId: user.tenantId,
    userId: user.id,
    userName: user.name,
    role: user.jobRole,
    action: 'PASSWORD_RESET',
    entity: 'User',
    entityId: user.id,
    ip: req.ip,
  });

  res.json({
    ok: true,
    message: 'Password updated successfully. You can now sign in with your new password.',
  });
});
