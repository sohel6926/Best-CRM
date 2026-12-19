import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { customerPortalRouter } from './modules/customer/portal.routes.js';
import { mediaRouter } from './modules/media/media.routes.js';
import { leadsRouter } from './modules/admin/leads.routes.js';
import { customersRouter } from './modules/admin/customers.routes.js';
import { quotationsRouter } from './modules/admin/quotations.routes.js';
import { itemsRouter } from './modules/admin/items.routes.js';
import { purchasesRouter } from './modules/admin/purchases.routes.js';
import { approvalsRouter } from './modules/admin/approvals.routes.js';
import { staffRouter } from './modules/admin/staff.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { publicRouter } from './modules/admin/public.routes.js';
import { crmRouter } from './modules/crm/crm.routes.js';

export const app = express();

app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }
      const normalized = origin.replace(/\/+$/, '');
      if (env.corsOriginList.includes(normalized)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'],
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter);

app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'degraded', database: 'disconnected', timestamp: new Date().toISOString() });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/customer', customerPortalRouter);
app.use('/api/public', publicRouter);
app.use('/api/media', mediaRouter);
app.use('/api/admin/leads', leadsRouter);
app.use('/api/admin/customers', customersRouter);
app.use('/api/admin/quotations', quotationsRouter);
app.use('/api/admin/items', itemsRouter);
app.use('/api/admin/purchases', purchasesRouter);
app.use('/api/admin/approvals', approvalsRouter);
app.use('/api/admin/staff', staffRouter);
app.use('/api/admin', adminRouter);
app.use('/api/crm', crmRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'API route not found' });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[API Error]', err.message);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

if (env.NODE_ENV !== 'test') {
  app.listen(env.PORT, () => {
    console.log(`Best-CRM API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });
}
