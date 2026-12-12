[CmdletBinding()]
param([switch]$Production, [ValidateRange(1,65535)][int]$Port = 3000)

$ErrorActionPreference = "Stop"

if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    throw "npm.cmd was not found. Install Node.js and make sure npm is available in PATH."
}

$previousPort = $env:PORT
Push-Location $PSScriptRoot
try {
    $env:PORT = "$Port"
    if (-not (Test-Path -LiteralPath 'node_modules/express')) {
        throw 'Run npm ci before starting DameosPOS.'
    }
    # One foreground Node process owns both Express and Next.js.
    if ($Production) {
        & node.exe backend/server.js
    } else {
        & node.exe backend/server.js --dev
    }
    exit $LASTEXITCODE
}
finally {
    $env:PORT = $previousPort
    Pop-Location
}
