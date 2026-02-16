# Security check script for Windows/PowerShell
# Security check script to ensure no sensitive data is committed

Write-Host "🔍 Checking for sensitive data in codebase..." -ForegroundColor Yellow

# Check for Supabase keys
Write-Host "Checking for Supabase keys in source files..." -ForegroundColor Cyan
$supabaseCheck = Get-ChildItem -Path src -Recurse -Include "*.ts","*.tsx" | Select-String "supabase.co" | Where-Object { $_.Line -notmatch "import.meta.env" }
if ($supabaseCheck) {
    Write-Host "⚠️  Found potential hardcoded Supabase URLs:" -ForegroundColor Red
    $supabaseCheck
} else {
    Write-Host "✅ No hardcoded Supabase URLs found" -ForegroundColor Green
}

# Check for API keys in source files
Write-Host "Checking for API keys in source files..." -ForegroundColor Cyan
$envCheck = Get-ChildItem -Path src -Recurse -Include "*.ts","*.tsx" | Select-String "VITE_" | Where-Object { $_.Line -notmatch "import.meta.env" }
if ($envCheck) {
    Write-Host "⚠️  Found potential hardcoded environment variables:" -ForegroundColor Red
    $envCheck
} else {
    Write-Host "✅ No hardcoded environment variables found" -ForegroundColor Green
}

# Check for .env files in git
Write-Host "Checking for .env files in git..." -ForegroundColor Cyan
$gitEnvFiles = git ls-files | Where-Object { $_ -match "\.env" }
if ($gitEnvFiles) {
    Write-Host "⚠️  .env files found in git:" -ForegroundColor Red
    $gitEnvFiles
} else {
    Write-Host "✅ No .env files committed to git" -ForegroundColor Green
}

# Check git status for uncommitted changes
Write-Host "Checking git status..." -ForegroundColor Cyan
git status --porcelain

Write-Host "✅ Security check completed!" -ForegroundColor Green