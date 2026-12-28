import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { cacheGet, cacheSet } from '../config/redis.js';

export type JobRole =
  | 'Super Admin'
  | 'Owner'
  | 'General Manager'
  | 'Operations Manager'
  | 'Accounts Manager'
  | 'Purchase Officer'
  | 'Storekeeper'
  | 'Receiver (GRN)'
  | 'Executive Chef'
  | 'Kitchen Captain'
  | 'Event Captain'
  | 'Cashier / Payer'
  | 'HR / Payroll'
  | 'Sales Executive'
  | 'Dispatch Lead'
  | 'Fleet Manager'
  | 'Auditor (Read Only)';

export type PermissionAction =
  | 'View'
  | 'Create'
  | 'Edit'
  | 'Approve'
  | 'Issue'
  | 'Receive'
  | 'Pay'
  | 'Cancel'
  | 'Export'
  | 'Reopen';

export const PRIVILEGED_FINANCE_ROLES: JobRole[] = [
  'Super Admin',
  'Owner',
  'General Manager',
  'Accounts Manager',
  'Auditor (Read Only)',
];

export const ROLE_PERMISSIONS: Record<JobRole, PermissionAction[]> = {
  'Super Admin': ['View', 'Create', 'Edit', 'Approve', 'Issue', 'Receive', 'Pay', 'Cancel', 'Export', 'Reopen'],
  Owner: ['View', 'Create', 'Edit', 'Approve', 'Issue', 'Receive', 'Pay', 'Cancel', 'Export', 'Reopen'],
  'General Manager': ['View', 'Create', 'Edit', 'Approve', 'Issue', 'Receive', 'Pay', 'Cancel', 'Export'],
  'Operations Manager': ['View', 'Create', 'Edit', 'Approve', 'Issue', 'Receive', 'Cancel', 'Export'],
  'Accounts Manager': ['View', 'Create', 'Edit', 'Approve', 'Pay', 'Export', 'Reopen'],
  'Purchase Officer': ['View', 'Create', 'Edit', 'Issue', 'Export'],
  Storekeeper: ['View', 'Create', 'Edit', 'Issue', 'Receive', 'Export'],
  'Receiver (GRN)': ['View', 'Create', 'Receive'],
  'Executive Chef': ['View', 'Create', 'Edit', 'Issue', 'Export'],
  'Kitchen Captain': ['View', 'Create', 'Edit', 'Issue'],
  'Event Captain': ['View', 'Create', 'Edit', 'Receive'],
  'Cashier / Payer': ['View', 'Create', 'Pay', 'Export'],
  'HR / Payroll': ['View', 'Create', 'Edit', 'Approve', 'Pay', 'Export'],
  'Sales Executive': ['View', 'Create', 'Edit', 'Export'],
  'Dispatch Lead': ['View', 'Create', 'Edit', 'Issue'],
  'Fleet Manager': ['View', 'Create', 'Edit', 'Export'],
  'Auditor (Read Only)': ['View', 'Export'],
};

export interface AuthUser {
  id: string;
  tenantId: string;
  email: string;
  name: string;
  jobRole: JobRole;
  crmId?: string | null;
  allowedModules?: string[] | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const token = authHeader.slice(7).trim();
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthUser;
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired access token' });
  }
}

export function canPerform(role: JobRole, action: PermissionAction): boolean {
  const perms = ROLE_PERMISSIONS[role];
  if (!perms) return false;
  return perms.includes(action);
}

export function requirePermission(action: PermissionAction) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!canPerform(req.user.jobRole, action)) {
      res.status(403).json({
        error: `Role '${req.user.jobRole}' is not permitted to perform '${action}'`,
      });
      return;
    }
    next();
  };
}

export function requireSuperAdmin() {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (req.user.jobRole !== 'Super Admin') {
      res.status(403).json({
        error: 'Super Admin privileges required for this endpoint',
      });
      return;
    }
    next();
  };
}

export function isPrivilegedFinanceRole(role: JobRole): boolean {
  return PRIVILEGED_FINANCE_ROLES.includes(role);
}

export function maskSensitiveFields<T extends Record<string, unknown>>(
  role: JobRole,
  record: T,
  fields: string[] = ['costPrice', 'purchasePrice', 'estimatedMarginPercent', 'marginPercent', 'netPayable', 'salary']
): T {
  if (isPrivilegedFinanceRole(role)) {
    return record;
  }
  const cloned = { ...record };
  for (const field of fields) {
    if (field in cloned) {
      (cloned as Record<string, unknown>)[field] = null;
    }
  }
  return cloned;
}

export async function auditLogAction(params: {
  tenantId: string;
  userId?: string;
  userName: string;
  role: string;
  action: string;
  entity?: string;
  entityId?: string;
  oldValue?: unknown;
  newValue?: unknown;
  reason?: string;
  ip?: string;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        tenantId: params.tenantId,
        userId: params.userId,
        userName: params.userName,
        role: params.role,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        oldValue: params.oldValue ? (params.oldValue as object) : undefined,
        newValue: params.newValue ? (params.newValue as object) : undefined,
        reason: params.reason,
        ip: params.ip,
      },
    });
  } catch (err) {
    console.error('[AuditLog] Failed to persist audit log:', err);
  }
}

export function idempotencyGuard() {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const key = req.headers['idempotency-key'];
    if (!key || typeof key !== 'string') {
      next();
      return;
    }
    const cacheKey = `idem:${req.user?.tenantId || 'anon'}:${req.method}:${req.originalUrl}:${key}`;
    const existing = await cacheGet(cacheKey);
    if (existing) {
      res.status(200).json(JSON.parse(existing));
      return;
    }

    const originalJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        void cacheSet(cacheKey, JSON.stringify(body), 86400);
      }
      return originalJson(body);
    }) as Response['json'];

    next();
  };
}
