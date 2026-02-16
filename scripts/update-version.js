import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get current version from package.json
const packagePath = path.join(__dirname, '../package.json');
const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

// Parse current version
const currentVersion = packageJson.version;
const [major, minor, patch] = currentVersion.split('.').map(Number);

// Increment patch version
const newVersion = `${major}.${minor}.${patch + 1}`;

// Update package.json
packageJson.version = newVersion;
fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2));

// Update version in SettingsDialog.tsx
const settingsDialogPath = path.join(__dirname, '../src/components/dashboard/SettingsDialog.tsx');
let settingsContent = fs.readFileSync(settingsDialogPath, 'utf8');

// Update all version references
settingsContent = settingsContent.replace(/Version \d+\.\d+\.\d+/g, `Version ${newVersion}`);
settingsContent = settingsContent.replace(/\d+\.\d+\.\d+/g, (match) => {
  // Only replace version numbers that look like our version pattern
  const versionPattern = /^\d+\.\d+\.\d+$/;
  if (versionPattern.test(match) && match.startsWith('0.')) {
    return newVersion;
  }
  return match;
});
settingsContent = settingsContent.replace(/2026\.02\.16\.v\d+\.\d+\.\d+/g, `2026.02.16.v${newVersion}`);

fs.writeFileSync(settingsDialogPath, settingsContent);

console.log(`✅ Version updated from ${currentVersion} to ${newVersion}`);
console.log(`📦 package.json: ${newVersion}`);
console.log(`🔧 SettingsDialog: ${newVersion}`);

// Update VERSION.md
const versionMdPath = path.join(__dirname, '../VERSION.md');
let versionMdContent = fs.readFileSync(versionMdPath, 'utf8');

// Remove any duplicate entries for the current version
const versionRegex = new RegExp(`## ${currentVersion} \\([^)]+\\)[\\s\\S]*?(?=\\n## |$)`, 'g');
versionMdContent = versionMdContent.replace(versionRegex, '');

const newEntry = `## ${newVersion} (${new Date().toISOString().split('T')[0]})
- Automatic version increment
- Simplified version display (removed duplicate build field)

`;

// Insert new entry after the first line
const lines = versionMdContent.split('\n');
lines.splice(3, 0, newEntry);
versionMdContent = lines.join('\n');

fs.writeFileSync(versionMdPath, versionMdContent);
console.log(`📝 VERSION.md updated with new entry`);