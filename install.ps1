# Saarthi installer for Windows PowerShell. Usage:
#   .\install.ps1 [--profile standard] [--pack typescript,payments] [--target claude,cursor]
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Error 'Saarthi needs Node.js 18 or newer: https://nodejs.org'
}
$major = [int](node -p 'process.versions.node.split(".")[0]')
if ($major -lt 18) { Write-Error "Node $(node --version) found; Saarthi needs 18 or newer." }
if ($args.Count -eq 0) {
  node "$here\bin\saarthi.js" setup
} else {
  node "$here\bin\saarthi.js" install @args
}
exit $LASTEXITCODE
