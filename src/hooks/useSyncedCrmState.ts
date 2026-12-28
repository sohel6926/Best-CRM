import { SetStateAction, useEffect, useRef, useState } from 'react';
import { apiRequest } from '../lib/api';

interface ServerCrmRecord {
  id: string;
  code: string;
  status: string;
  data: Record<string, unknown>;
}

function getRowKey<T extends object>(item: T, fallbackIndex: number): string {
  const rec = item as Record<string, unknown>;
  return String(
    rec.id ?? rec.code ?? rec.roomNumber ?? rec.month ?? rec.day ?? `row-${fallbackIndex}`
  );
}

function getStorageKey(crmId: string, moduleKey: string): string {
  return `bestcrm_crm_${crmId}_${moduleKey}`;
}

function readLocalRows<T>(crmId: string, moduleKey: string, fallback: T[]): T[] {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(getStorageKey(crmId, moduleKey));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalRows<T>(crmId: string, moduleKey: string, rows: T[]) {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(getStorageKey(crmId, moduleKey), JSON.stringify(rows));
  } catch {
    // ignore storage errors
  }
}

/**
 * Drop-in replacement for useState<T[]> in CRM module pages.
 * Hydrates from /api/crm/:crmId/:moduleKey on mount and persists
 * creates, edits, and deletions to PostgreSQL (CrmEntityRecord),
 * with localStorage persistence as offline/demo fallback.
 */
export function useSyncedCrmState<T extends object>(
  crmId: string,
  moduleKey: string,
  initialRows: T[]
): [T[], (value: SetStateAction<T[]>) => void] {
  const [rows, setRowsInternal] = useState<T[]>(() => readLocalRows(crmId, moduleKey, initialRows));
  const serverIdsRef = useRef<Map<string, string>>(new Map());
  const rowsRef = useRef<T[]>(rows);
  rowsRef.current = rows;

  useEffect(() => {
    let active = true;
    void apiRequest<{ records: ServerCrmRecord[] }>(
      `/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}`
    )
      .then((res) => {
        if (!active || !Array.isArray(res.records) || res.records.length === 0) return;
        const map = new Map<string, string>();
        const hydrated = res.records.map((r, idx) => {
          const shortCode =
            r.code && !/^c[a-z0-9]{20,}$/i.test(r.code)
              ? r.code
              : `#${String(idx + 1).padStart(2, '0')}`;
          const item = {
            ...(r.data as unknown as T),
            id: shortCode,
            status: r.status,
          };
          map.set(getRowKey(item, idx), r.id);
          return item;
        });
        serverIdsRef.current = map;
        setRowsInternal(hydrated);
        writeLocalRows(crmId, moduleKey, hydrated);
      })
      .catch(() => {
        // Keep localStorage / preview rows if backend is offline
      });
    return () => {
      active = false;
    };
  }, [crmId, moduleKey]);

  const setSyncedRows = (value: SetStateAction<T[]>) => {
    const prev = rowsRef.current;
    const next = typeof value === 'function' ? (value as (p: T[]) => T[])(prev) : value;
    setRowsInternal(next);
    writeLocalRows(crmId, moduleKey, next);

    const prevMap = new Map(prev.map((item, idx) => [getRowKey(item, idx), item]));
    const nextMap = new Map(next.map((item, idx) => [getRowKey(item, idx), item]));

    // 1. Created items
    next.forEach((item, idx) => {
      const key = getRowKey(item, idx);
      if (!prevMap.has(key)) {
        const { id: _id, status, ...dataFields } = item as Record<string, unknown>;
        void apiRequest<{ record: ServerCrmRecord }>(
          `/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}`,
          {
            method: 'POST',
            body: JSON.stringify({
              code: key,
              status: typeof status === 'string' ? status : 'Active',
              data: dataFields,
            }),
          }
        )
          .then((res) => {
            if (res.record?.id) {
              serverIdsRef.current.set(key, res.record.id);
            }
          })
          .catch(() => {});
      }
    });

    // 2. Updated items
    next.forEach((item, idx) => {
      const key = getRowKey(item, idx);
      const oldItem = prevMap.get(key);
      if (oldItem && JSON.stringify(oldItem) !== JSON.stringify(item)) {
        const { id: _id, status, ...dataFields } = item as Record<string, unknown>;
        const serverId = serverIdsRef.current.get(key);
        if (serverId) {
          void apiRequest(
            `/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}/${encodeURIComponent(serverId)}`,
            {
              method: 'PATCH',
              body: JSON.stringify({
                status: typeof status === 'string' ? status : 'Active',
                data: dataFields,
              }),
            }
          ).catch(() => {});
        } else {
          void apiRequest<{ record: ServerCrmRecord }>(
            `/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}`,
            {
              method: 'POST',
              body: JSON.stringify({
                code: key,
                status: typeof status === 'string' ? status : 'Active',
                data: dataFields,
              }),
            }
          )
            .then((res) => {
              if (res.record?.id) {
                serverIdsRef.current.set(key, res.record.id);
              }
            })
            .catch(() => {});
        }
      }
    });

    // 3. Deleted items
    prev.forEach((oldItem, idx) => {
      const key = getRowKey(oldItem, idx);
      if (!nextMap.has(key)) {
        const serverId = serverIdsRef.current.get(key);
        if (serverId) {
          void apiRequest(
            `/api/crm/${encodeURIComponent(crmId)}/${encodeURIComponent(moduleKey)}/${encodeURIComponent(serverId)}`,
            { method: 'DELETE' }
          ).catch(() => {});
          serverIdsRef.current.delete(key);
        }
      }
    });
  };

  return [rows, setSyncedRows];
}
