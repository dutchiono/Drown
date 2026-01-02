$ErrorActionPreference = "Stop"

Write-Host "[1/5] Bundling application..."
# Exclude node_modules matching the gitignore roughly (manually listed here for safety)
tar -czf deploy_bundle.tar.gz backend frontend contracts deployment ecosystem.config.js package.json

Write-Host "[2/5] Creating remote directory..."
ssh -o BatchMode=yes -o StrictHostKeyChecking=no root@bushleague.xyz "mkdir -p /root/drown_app"

Write-Host "[3/5] Uploading bundle..."
scp -o BatchMode=yes -o StrictHostKeyChecking=no deploy_bundle.tar.gz root@bushleague.xyz:/root/drown_app/deploy_bundle.tar.gz

Write-Host "[4/5] Extracting and Installing (Remote)..."
$remoteScript = @"
cd /root/drown_app
tar -xzf deploy_bundle.tar.gz
rm deploy_bundle.tar.gz

echo '--- Backend Setup ---'
cd backend
if [ ! -f .env ]; then cp .env.example .env; fi
npm install --production
pm2 start ../ecosystem.config.js
pm2 save

echo '--- Frontend Setup ---'
cd ../frontend
npm install
npm run build

echo '--- Nginx Setup ---'
cp ../deployment/drown_bushleague_xyz.conf /etc/nginx/sites-available/drown_bushleague_xyz
ln -sf /etc/nginx/sites-available/drown_bushleague_xyz /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
"@

ssh -o BatchMode=yes -o StrictHostKeyChecking=no root@bushleague.xyz $remoteScript

Write-Host "[5/5] Deployment Complete! http://drown.bushleague.xyz"
Remove-Item deploy_bundle.tar.gz
