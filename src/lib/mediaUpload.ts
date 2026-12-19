import { apiRequest } from './api';

export type MediaFolder =
  | 'menus'
  | 'invoices'
  | 'documents'
  | 'vehicles'
  | 'staff'
  | 'crm'
  | 'general';

export interface UploadedMediaResult {
  publicUrl: string;
  key: string;
}

/**
 * Uploads a file directly via a short-lived signed upload URL and returns the CDN asset URL.
 */
export async function uploadMediaFile(
  file: File,
  folder: MediaFolder = 'general'
): Promise<UploadedMediaResult> {
  const { uploadUrl, publicUrl, key } = await apiRequest<{
    uploadUrl: string;
    publicUrl: string;
    key: string;
  }>('/api/media/presign', {
    method: 'POST',
    body: JSON.stringify({
      fileName: file.name,
      contentType: file.type || 'application/octet-stream',
      folder,
    }),
  });

  const uploadRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
    },
    body: file,
  });

  if (!uploadRes.ok) {
    throw new Error('Failed to save file');
  }

  return { publicUrl, key };
}
