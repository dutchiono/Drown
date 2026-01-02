$ErrorActionPreference = "Stop"

Write-Host "[1/5] Bundling application..."
# Use git archive to cleanly bundle only tracked files (skips node_modules)
git archive --format=tar.gz -o deploy_bundle.tar.gz HEAD

Write-Host "[2/5] Creating remote directory..."
ssh -o BatchMode=yes -o StrictHostKeyChecking=no root@bushleague.xyz "mkdir -p /var/www/drown"

Write-Host "[3/5] Uploading bundle..."
scp -o BatchMode=yes -o StrictHostKeyChecking=no deploy_bundle.tar.gz root@bushleague.xyz:/var/www/drown/deploy_bundle.tar.gz

Write-Host "[4/5] Extracting and Installing (Remote)..."
$remoteScript = @"
cd /var/www/drown
tar -xzf deploy_bundle.tar.gz
rm deploy_bundle.tar.gz

echo '--- Backend Setup ---'
cd /var/www/drown/backend
if [ ! -f .env ]; then cp .env.example .env; fi
npm install --production
cd /var/www/drown
pm2 start ecosystem.config.js
pm2 save

echo '--- Frontend Setup ---'
cd /var/www/drown/frontend
npm install
npm run build

echo '--- Nginx Setup ---'
cd /var/www/drown

# Check if SSL is already configured (Certbot managed)
if grep -q "ssl_certificate" /etc/nginx/sites-available/drown_bushleague_xyz; then
    echo "SSL detected. Skipping Nginx config overwrite to preserve HTTPS."
else
    echo "Installing fresh Nginx config..."
    cp deployment/drown_bushleague_xyz.conf /etc/nginx/sites-available/drown_bushleague_xyz
    ln -sf /etc/nginx/sites-available/drown_bushleague_xyz /etc/nginx/sites-enabled/
    # Fix permissions so Nginx can read it
    chown -R www-data:www-data /var/www/drown/frontend/dist
    nginx -t && systemctl reload nginx
fi
"@

ssh -o BatchMode=yes -o StrictHostKeyChecking=no root@bushleague.xyz $remoteScript.Replace("`r", "")

Write-Host "[5/5] Deployment Complete! http://drown.bushleague.xyz"
Remove-Item deploy_bundle.tar.gz
