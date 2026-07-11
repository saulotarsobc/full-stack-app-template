function Clear-Step($Message, $Paths) {
    foreach ($Path in $Paths) {
        npx rimraf $Path | Out-Null;
    };

    Write-Host "$Message " -NoNewline -BackgroundColor Blue;
    Write-Host "✅" -ForegroundColor Green;
}

Clear-Step "Limpando raiz" @(
    ".turbo",
    "dist"
);

Clear-Step "Limpando api" @(
    "apps/api/dist",
    "apps/api/.turbo"
);

Clear-Step "Limpando web" @(
    "apps/web/.next",
    "apps/web/.turbo"
);

Clear-Step "Limpando api-client" @(
    "packages/api-client/dist",
    "packages/api-client/.turbo"
);

Clear-Step "Limpando database" @(
    "packages/database/dist",
    "packages/database/.turbo"
);