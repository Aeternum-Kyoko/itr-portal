# Powershell script to start local portable PostgreSQL database cluster

$PgPath = "$PSScriptRoot\postgres-portable\pgsql"
$BinPath = "$PgPath\bin"
$DataPath = "$PSScriptRoot\postgres-portable\data"

# Add PG bin to PATH for this script session
$env:Path = "$BinPath;" + $env:Path

# Check if data directory exists
if (-not (Test-Path $DataPath)) {
    Write-Host "Database cluster not found. Initializing new cluster with UTF8 encoding..."
    & "$BinPath\initdb.exe" -D $DataPath -U itr_user --auth-host=trust --auth-local=trust -E UTF8 --locale=C
}

# Start PostgreSQL server using pg_ctl
Write-Host "Starting PostgreSQL database server..."
& "$BinPath\pg_ctl.exe" -D $DataPath -o "-p 5432" -l "$DataPath\server.log" start

# Wait a brief moment for the database to boot
Start-Sleep -Seconds 3

# Verify if database exists and create if necessary
Write-Host "Verifying database existence..."
$databases = & "$BinPath\psql.exe" -U itr_user -d postgres -t -c "SELECT datname FROM pg_database WHERE datname = 'itr_portal';"
if ($databases -notmatch 'itr_portal') {
    Write-Host "Creating database 'itr_portal'..."
    & "$BinPath\createdb.exe" -U itr_user itr_portal
    Write-Host "Database 'itr_portal' successfully created."
} else {
    Write-Host "Database 'itr_portal' already exists."
}

Write-Host "Local PostgreSQL server is active and running!"
