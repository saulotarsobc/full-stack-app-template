#!/usr/bin/env pwsh
# Build das imagens e deploy do stack no Docker Swarm.
# Uso: ./deploy.ps1
#
# stack deploy NAO builda imagens -> buildamos antes com compose (honra build:).
# --resolve-image never: single-node usa as imagens locais, sem tentar pull de registry.

$ErrorActionPreference = "Stop"
$stack = "syntor"

Write-Host "==> Build das imagens (syntor/api, syntor/web, syntor/worker-olts)..." -ForegroundColor Cyan
docker compose -f stack.yaml build
if ($LASTEXITCODE -ne 0) { throw "Build falhou" }

Write-Host "==> Deploy do stack '$stack'..." -ForegroundColor Cyan
docker stack deploy -c stack.yaml --resolve-image never $stack
if ($LASTEXITCODE -ne 0) { throw "Deploy falhou" }

Write-Host "==> Services:" -ForegroundColor Cyan
docker stack services $stack
