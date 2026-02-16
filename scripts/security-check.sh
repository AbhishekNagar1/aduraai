#!/bin/bash
# Security check script to ensure no sensitive data is committed

echo "🔍 Checking for sensitive data in codebase..."

# Check for Supabase keys
echo "Checking for Supabase keys in source files..."
grep -r "supabase.co" src/ --include="*.ts" --include="*.tsx" | grep -v "import.meta.env" || echo "✅ No hardcoded Supabase URLs found"

# Check for API keys
echo "Checking for API keys in source files..."
grep -r "VITE_" src/ --include="*.ts" --include="*.tsx" | grep -v "import.meta.env" || echo "✅ No hardcoded environment variables found"

# Check for .env files
echo "Checking for .env files in git..."
git ls-files | grep "\.env" || echo "✅ No .env files committed to git"

# Check git status for uncommitted changes
echo "Checking git status..."
git status --porcelain

echo "✅ Security check completed!"