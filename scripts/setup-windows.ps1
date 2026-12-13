$ErrorActionPreference = 'Stop'

Write-Host ''
Write-Host '  NIKO BROWSER - WINDOWS SETUP' -ForegroundColor Magenta
Write-Host '  --------------------------------' -ForegroundColor DarkGray

$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCommand) {
  Write-Host 'Node.js was not found.' -ForegroundColor Red
  Write-Host 'Install Node.js 24 LTS (or 22.12+) from https://nodejs.org/ and reopen PowerShell.'
  exit 1
}

$nodeVersion = node -p "process.versions.node"
$majorVersion = [int]($nodeVersion.Split('.')[0])
$minorVersion = [int]($nodeVersion.Split('.')[1])
if (($majorVersion -lt 22) -or (($majorVersion -eq 22) -and ($minorVersion -lt 12))) {
  Write-Host "Node.js $nodeVersion is too old. Niko requires Node.js 22.12 or newer." -ForegroundColor Red
  exit 1
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  Write-Host 'npm was not found. Reinstall Node.js with npm included.' -ForegroundColor Red
  exit 1
}

Write-Host "Using Node.js $nodeVersion" -ForegroundColor Green
Write-Host 'Installing project dependencies...' -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) {
  Write-Host 'Dependency installation failed. Check the error above and your internet connection.' -ForegroundColor Red
  exit $LASTEXITCODE
}

Write-Host ''
Write-Host 'Setup complete.' -ForegroundColor Green
Write-Host 'Next commands:' -ForegroundColor Cyan
Write-Host '  code .'
Write-Host '  npm run dev'
Write-Host ''
