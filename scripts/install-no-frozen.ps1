Write-Host "";
Write-Host "═══════════════════════════════════════" -ForegroundColor DarkCyan;
Write-Host "📦 Instalando dependências..." -ForegroundColor Cyan;
Write-Host "═══════════════════════════════════════" -ForegroundColor DarkCyan;

pnpm install --no-frozen-lockfile;

Write-Host "✅ Dependências instaladas com sucesso" -ForegroundColor Green;