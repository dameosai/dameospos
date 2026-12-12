[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$projectRoot = $PSScriptRoot
$packageJsonPath = Join-Path $projectRoot "package.json"

if (-not (Test-Path -LiteralPath $packageJsonPath -PathType Leaf)) {
    throw "package.json was not found in $projectRoot."
}

if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    throw "npm.cmd was not found. Install Node.js and make sure npm is available in PATH."
}

$packageJson = Get-Content -LiteralPath $packageJsonPath -Raw | ConvertFrom-Json
$dependencies = @($packageJson.dependencies.PSObject.Properties.Name)
$devDependencies = @($packageJson.devDependencies.PSObject.Properties.Name)

Push-Location $projectRoot
try {
    if ($dependencies.Count -gt 0) {
        $latestDependencies = @($dependencies | ForEach-Object { "${_}@latest" })
        Write-Host "Updating production dependencies..." -ForegroundColor Cyan
        & npm.cmd install --save-prod @latestDependencies
        if ($LASTEXITCODE -ne 0) {
            throw "Updating production dependencies failed with exit code $LASTEXITCODE."
        }
    }

    if ($devDependencies.Count -gt 0) {
        $latestDevDependencies = @($devDependencies | ForEach-Object { "${_}@latest" })
        Write-Host "Updating development dependencies..." -ForegroundColor Cyan
        & npm.cmd install --save-dev @latestDevDependencies
        if ($LASTEXITCODE -ne 0) {
            throw "Updating development dependencies failed with exit code $LASTEXITCODE."
        }
    }

    & npm.cmd test
    if ($LASTEXITCODE -ne 0) { throw "Backend tests failed." }
    & npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw "Frontend build failed." }
    Write-Host "Running npm audit..." -ForegroundColor Cyan
    & npm.cmd audit
    $auditExitCode = $LASTEXITCODE

    if ($auditExitCode -ne 0) {
        Write-Warning "Dependencies were updated, but npm audit still reports vulnerabilities. Review them before using npm audit fix --force."
        exit $auditExitCode
    }

    Write-Host "Dependencies are up to date and npm audit passed." -ForegroundColor Green
}
finally {
    Pop-Location
}
