[CmdletBinding()]
param(
    [ValidateRange(1024,65535)][int]$Port = 3002,
    [string]$ApiBaseUrl = 'http://127.0.0.1:3001/api/v1',
    [string]$PublicSiteOrigin = 'http://127.0.0.1:3000'
)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$workspacePath = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
if (-not (Get-Command pnpm.cmd -ErrorAction SilentlyContinue)) { throw 'Instalar pnpm antes de iniciar.' }
if (-not (Test-Path -LiteralPath (Join-Path $workspacePath 'apps/admin/node_modules/next/package.json'))) { throw 'Ejecutar pnpm install --frozen-lockfile desde la raíz.' }
$savedAdminEnvironment = @{}
foreach ($settingName in @('API_MODE','APP_ENV','API_BASE_URL','WEB_ORIGIN','PUBLIC_SITE_ORIGIN','NEXT_TELEMETRY_DISABLED')) {
    $savedAdminEnvironment[$settingName] = [Environment]::GetEnvironmentVariable($settingName, 'Process')
}
Push-Location -LiteralPath $workspacePath
try {
    $env:API_MODE = 'live'
    $env:APP_ENV = 'development'
    $env:API_BASE_URL = $ApiBaseUrl
    $env:WEB_ORIGIN = "http://127.0.0.1:$Port"
    $env:PUBLIC_SITE_ORIGIN = $PublicSiteOrigin
    $env:NEXT_TELEMETRY_DISABLED = '1'
    Write-Host "Panel: http://127.0.0.1:$Port/admin"
    Write-Host 'Auth se configura en apps/admin/.env.local. La API sigue autorizando cada operación.'
    & pnpm.cmd --filter '@sorteos/admin' exec next dev --hostname 127.0.0.1 --port $Port
    if ($LASTEXITCODE -ne 0) { throw "El panel terminó con código $LASTEXITCODE." }
} finally {
    Pop-Location
    foreach ($settingName in $savedAdminEnvironment.Keys) {
        [Environment]::SetEnvironmentVariable($settingName, $savedAdminEnvironment[$settingName], 'Process')
    }
}
