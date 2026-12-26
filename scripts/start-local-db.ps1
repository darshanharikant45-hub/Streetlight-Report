$ErrorActionPreference = "Stop"
$workDir = Join-Path (Split-Path $PSScriptRoot -Parent) "work"
$dataDir = Join-Path $workDir "postgres-data"
$logFile = Join-Path $workDir "postgres.log"
$pgCtl = "C:\Program Files\PostgreSQL\19\bin\pg_ctl.exe"
$pgIsReady = "C:\Program Files\PostgreSQL\19\bin\pg_isready.exe"

if (-not (Test-Path -LiteralPath (Join-Path $dataDir "PG_VERSION"))) {
  throw "The local PostgreSQL cluster is missing at $dataDir."
}

& $pgCtl status -D $dataDir *> $null
if ($LASTEXITCODE -eq 0) {
  Write-Host "Local PostgreSQL is already running."
} else {
  & $pgCtl start -D $dataDir -l $logFile -o "-h 127.0.0.1 -p 5433" -w -t 20
  if ($LASTEXITCODE -ne 0) {
    Get-Content -LiteralPath $logFile -Tail 20 -ErrorAction SilentlyContinue
    throw "PostgreSQL could not start."
  }
}

& $pgIsReady -h 127.0.0.1 -p 5433 -t 3
if ($LASTEXITCODE -ne 0) {
  throw "PostgreSQL is not accepting connections on 127.0.0.1:5433."
}
