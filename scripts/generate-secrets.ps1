# BoostxAI — Génération des secrets manquants
# Exécuter : powershell -ExecutionPolicy Bypass -File scripts/generate-secrets.ps1

Write-Host "`n=== BoostxAI Secret Generator ===" -ForegroundColor Cyan
Write-Host "Copie ces valeurs dans backend/.env`n" -ForegroundColor Yellow

# JWT_SECRET (32 bytes = 64 hex chars)
$jwtSecret = -join ((1..32) | ForEach-Object { '{0:x2}' -f (Get-Random -Max 256) })
Write-Host "JWT_SECRET=$jwtSecret" -ForegroundColor Green

# JWT_REFRESH_SECRET (différent du JWT_SECRET)
$jwtRefresh = -join ((1..32) | ForEach-Object { '{0:x2}' -f (Get-Random -Max 256) })
Write-Host "JWT_REFRESH_SECRET=$jwtRefresh" -ForegroundColor Green

# ENCRYPTION_KEY (32 bytes = 64 hex chars pour AES-256)
$encKey = -join ((1..32) | ForEach-Object { '{0:x2}' -f (Get-Random -Max 256) })
Write-Host "ENCRYPTION_KEY=$encKey" -ForegroundColor Green

# METRICS_PASSWORD
$metricsPass = -join ((1..12) | ForEach-Object { [char](Get-Random -Min 65 -Max 90) + [char](Get-Random -Min 97 -Max 122) } | Get-Random -Count 16)
Write-Host "METRICS_PASSWORD=$metricsPass" -ForegroundColor Green

Write-Host "`n✅ Secrets générés. Copie chaque ligne dans backend/.env" -ForegroundColor Cyan
Write-Host "⚠️  Ne partage JAMAIS ces valeurs.`n" -ForegroundColor Red
