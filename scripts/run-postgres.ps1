# Powershell script to run portable PostgreSQL in the foreground

$PgPath = "$PSScriptRoot\postgres-portable\pgsql"
$BinPath = "$PgPath\bin"
$DataPath = "$PSScriptRoot\postgres-portable\data"

# Add PG bin to PATH
$env:Path = "$BinPath;" + $env:Path

Write-Host "Running PostgreSQL in foreground..."
& "$BinPath\postgres.exe" -D $DataPath -p 5432
