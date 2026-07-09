#!/bin/bash
set -e

echo "===== GlockAC Panel Deployment ====="
echo ""

# 1. Build the Docker image
echo "[1/5] Building Docker image..."
docker compose build

# 2. Start the app (without SSL first for certbot)
echo "[2/5] Starting services..."
docker compose up -d app

# 3. Wait for app to be ready
echo "[3/5] Waiting for app to start..."
sleep 5

# 4. Initial SSL certificate (run once)
echo "[4/5] Obtaining SSL certificate..."
echo "Make sure DNS A records point to this server:"
echo "  glockac.xyz -> $(curl -s ifconfig.me || echo 'YOUR_SERVER_IP')"
echo "  www.glockac.xyz -> $(curl -s ifconfig.me || echo 'YOUR_SERVER_IP')"
echo ""

read -p "DNS configured? Press Enter to continue..."

docker compose run --rm certbot certonly --webroot \
  --webroot-path=/var/www/certbot \
  -d glockac.xyz -d www.glockac.xyz \
  --email admin@glockac.xyz --agree-tos --no-eff-email

# 5. Restart with SSL enabled
echo "[5/5] Restarting with SSL..."
docker compose down
docker compose up -d

echo ""
echo "===== Deployment Complete ====="
echo "Visit https://glockac.xyz"
