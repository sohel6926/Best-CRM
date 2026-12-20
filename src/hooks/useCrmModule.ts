import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

export interface CrmRecordItem {
  id: string;
  code: string;
  status: string;
  data: Record<string, unknown>;
  mediaUrls?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export function useCrmModule(crmId: string, moduleKey: string) {
  const [records, setRecords] = useState<CrmRecordItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ records: CrmRecordItem[] }>(
        `/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}`
      );
      setRecords(res.records || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load records');
    } finally {
      setLoading(false);
    }
  }, [crmId, moduleKey]);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const createRecord = async (payload: {
    code?: string;
    status?: string;
    data: Record<string, unknown>;
    mediaUrls?: string[];
  }) => {
    const res = await apiRequest<{ record: CrmRecordItem }>(
      `/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    setRecords((prev) => [res.record, ...prev]);
    return res.record;
  };

  const updateRecord = async (
    id: string,
    payload: { status?: string; data?: Record<string, unknown>; mediaUrls?: string[] }
  ) => {
    const res = await apiRequest<{ record: CrmRecordItem }>(
      `/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    );
    setRecords((prev) => prev.map((r) => (r.id === id ? res.record : r)));
    return res.record;
  };

  const archiveRecord = async (id: string) => {
    await apiRequest(
      `/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  return {
    records,
    setRecords,
    loading,
    error,
    reload: loadRecords,
    createRecord,
    updateRecord,
    archiveRecord,
  };
}
