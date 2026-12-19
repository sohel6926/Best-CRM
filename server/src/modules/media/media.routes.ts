import { Router, Request, Response } from 'express';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { authenticate, auditLogAction } from '../../middleware/auth.js';

export const mediaRouter = Router();

const s3Client = new S3Client({
  region: env.AWS_REGION,
  credentials:
    env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
      ? {
          accessKeyId: env.AWS_ACCESS_KEY_ID,
          secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
        }
      : undefined,
});

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

const presignSchema = z.object({
  fileName: z.string().min(1).max(200),
  contentType: z.string().refine((v) => ALLOWED_MIME_TYPES.has(v), {
    message: 'Unsupported file type. Allowed: JPEG, PNG, WEBP, GIF, PDF.',
  }),
  folder: z
    .enum(['menus', 'invoices', 'documents', 'vehicles', 'staff', 'crm', 'general'])
    .default('general'),
});

mediaRouter.post('/presign', authenticate, async (req: Request, res: Response) => {
  const parsed = presignSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid upload request', details: parsed.error.flatten() });
    return;
  }

  const ext = parsed.data.fileName.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'bin';
  const safeId = crypto.randomUUID();
  const key = `tenants/${req.user!.tenantId}/${parsed.data.folder}/${safeId}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: key,
    ContentType: parsed.data.contentType,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 });
  const cdnBase = env.CLOUDFRONT_URL.replace(/\/+$/, '');
  const publicUrl = `${cdnBase}/${key}`;

  await auditLogAction({
    tenantId: req.user!.tenantId,
    userId: req.user!.id,
    userName: req.user!.name,
    role: req.user!.jobRole,
    action: 'MEDIA_UPLOAD_PRESIGNED',
    entity: 'Media',
    entityId: key,
    newValue: { folder: parsed.data.folder, contentType: parsed.data.contentType },
    ip: req.ip,
  });

  res.json({
    uploadUrl,
    publicUrl,
    key,
  });
});

mediaRouter.delete('/', authenticate, async (req: Request, res: Response) => {
  const key = typeof req.body?.key === 'string' ? req.body.key : '';
  const expectedPrefix = `tenants/${req.user!.tenantId}/`;
  if (!key.startsWith(expectedPrefix)) {
    res.status(403).json({ error: 'Forbidden media key' });
    return;
  }

  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: env.S3_BUCKET_NAME,
      Key: key,
    })
  );

  res.json({ deleted: true, key });
});
