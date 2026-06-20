#!/usr/bin/env pwsh
# Derruba o stack do ambiente dev (contraparte do deploy.ps1).
#
# Uso:
#   ./drop.ps1                 # remove o stack (mantem volumes/dados, imagens e o swarm)
#   ./drop.ps1 -Volumes        # tambem apaga os volumes (DADOS do MariaDB e RabbitMQ!)
#   ./drop.ps1 -Images         # tambem remove as imagens syntor/*:dev
#   ./drop.ps1 -LeaveSwarm     # tambem sai do swarm (docker swarm leave --force)
#   ./drop.ps1 -All            # = -Volumes -Images -LeaveSwarm
#
# Sem flags e seguro: so remove os services; os dados persistem nos volumes.

param(
  [switch]$Volumes,
  [switch]$Images,
  [switch]$LeaveSwarm,
  [switch]$All
)

$ErrorActionPreference = "Stop"
$stack = "syntor"

if ($All) { $Volumes = $true; $Images = $true; $LeaveSwarm = $true }

# --- remove o stack ---
$exists = docker stack ls --format '{{.Name}}' | Where-Object { $_ -eq $stack }
if ($exists) {
  Write-Host "==> Removendo stack '$stack'..." -ForegroundColor Cyan
  docker stack rm $stack | Out-Null

  # docker stack rm retorna antes de tudo sumir; espera os containers do stack saírem
  Write-Host "==> Aguardando containers encerrarem..." -ForegroundColor Cyan
  $deadline = 60
  while ($deadline -gt 0) {
    $running = docker ps -a --filter "name=${stack}_" --format '{{.Names}}'
    if (-not $running) { break }
    Start-Sleep -Seconds 2
    $deadline -= 2
  }
  # a rede overlay tambem demora um instante pra ser liberada
  $deadline = 30
  while ($deadline -gt 0) {
    $net = docker network ls --filter name=syntor-isp-dev-network --format '{{.Name}}'
    if (-not $net) { break }
    Start-Sleep -Seconds 2
    $deadline -= 2
  }
  Write-Host "    stack removido." -ForegroundColor Green
} else {
  Write-Host "==> Stack '$stack' nao esta ativo." -ForegroundColor Yellow
}

# --- volumes (dados) ---
if ($Volumes) {
  Write-Host "==> Removendo volumes (DADOS) ..." -ForegroundColor Cyan
  foreach ($v in @("syntor-isp-dev-database-data", "syntor-isp-dev-rabbitmq-data")) {
    try { docker volume rm $v 2>$null | Out-Null; Write-Host "    removido: $v" -ForegroundColor Green }
    catch { Write-Host "    pulado (inexistente ou em uso): $v" -ForegroundColor Yellow }
  }
}

# --- imagens buildadas ---
if ($Images) {
  Write-Host "==> Removendo imagens syntor/*:dev ..." -ForegroundColor Cyan
  foreach ($img in @("syntor/api:dev", "syntor/web:dev", "syntor/worker-olts:dev")) {
    try { docker image rm $img 2>$null | Out-Null; Write-Host "    removida: $img" -ForegroundColor Green }
    catch { Write-Host "    pulada (inexistente): $img" -ForegroundColor Yellow }
  }
}

# --- sair do swarm ---
if ($LeaveSwarm) {
  Write-Host "==> Saindo do swarm..." -ForegroundColor Cyan
  docker swarm leave --force 2>&1 | Out-Null
  Write-Host "    swarm desativado." -ForegroundColor Green
}

Write-Host "`n==> Pronto." -ForegroundColor Cyan
