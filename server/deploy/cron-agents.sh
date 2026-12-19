#!/usr/bin/env bash
# Nightly Audit, SLA Breach & FEFO Expiry Check Cron Helper
set -euo pipefail

API_HEALTH_URL="http://127.0.0.1:5000/api/health"
curl -fsS "$API_HEALTH_URL" >/dev/null || {
  echo "[CRON] API health check failed at $(date -Is)"
  pm2 restart bestcrm-api
}
