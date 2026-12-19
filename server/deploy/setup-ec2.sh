#!/usr/bin/env bash
set -euo pipefail

echo "=== Best-CRM EC2 Production Setup (Ubuntu 26.04 LTS) ==="

sudo apt-get update -y
sudo apt-get install -y curl git nginx postgresql postgresql-contrib redis-server certbot python3-certbot-nginx

# Install Node.js 24 LTS if missing
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

sudo npm install -g pm2

# Prepare log directory
sudo mkdir -p /var/log/bestcrm
sudo chown -R "$USER":"$USER" /var/log/bestcrm

# Start services
sudo systemctl enable postgresql redis-server nginx
sudo systemctl start postgresql redis-server nginx

# Install backend dependencies & build
cd /var/www/best-crm/server
npm ci
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run build

# Configure Nginx
sudo cp /var/www/best-crm/server/deploy/nginx.conf /etc/nginx/sites-available/bestcrm
sudo ln -sf /etc/nginx/sites-available/bestcrm /etc/nginx/sites-enabled/bestcrm
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

# Start PM2 cluster
pm2 start /var/www/best-crm/server/deploy/ecosystem.config.cjs
pm2 save

echo "=== Setup complete. Verify health at http://127.0.0.1:5000/api/health ==="
