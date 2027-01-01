// build.mjs — empties dist/ and copies site/ into it, plus public/CNAME
// unchanged. Also adds cache-busting version strings to site.css, pattern.js
// and page.js references. No dependencies; works on Node 18. Run from the
// repo root (npm run build does that).
import { rmSync, mkdirSync, readdirSync, copyFileSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

// Compute version string (first 8 chars of SHA-256) for a file
function versionOf(filePath) {
  const content = readFileSync(filePath);
  return createHash('sha256').update(content).digest('hex').slice(0, 8);
}

function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const s = join(src, entry);
    const d = join(dest, entry);
    if (statSync(s).isDirectory()) copyDir(s, d);
    else copyFileSync(s, d);
  }
}

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
copyDir('site', 'dist');
copyFileSync('public/CNAME', 'dist/CNAME');

// Add cache-busting to HTML files
const versionedAssets = [
  { path: 'dist/css/site.css', name: '/css/site.css' },
  { path: 'dist/js/pattern.js', name: '/js/pattern.js' },
  { path: 'dist/js/page.js', name: '/js/page.js' }
];

const versions = {};
for (const asset of versionedAssets) {
  versions[asset.name] = versionOf(asset.path);
}

// Process all HTML files in dist/
function processHtmlFile(filePath) {
  let content = readFileSync(filePath, 'utf8');
  let modified = false;
  
  for (const [assetPath, version] of Object.entries(versions)) {
    // Replace href="/css/site.css" with href="/css/site.css?v=abc12345"
    const hrefPattern = new RegExp(`(href=["'])${assetPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(["'])`, 'g');
    const srcPattern = new RegExp(`(src=["'])${assetPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(["'])`, 'g');
    
    const newContent = content
      .replace(hrefPattern, `$1${assetPath}?v=${version}$2`)
      .replace(srcPattern, `$1${assetPath}?v=${version}$2`);
    
    if (newContent !== content) {
      content = newContent;
      modified = true;
    }
  }
  
  if (modified) {
    writeFileSync(filePath, content);
  }
}

function walkAndProcessHtml(dir) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      walkAndProcessHtml(fullPath);
    } else if (entry.endsWith('.html')) {
      processHtmlFile(fullPath);
    }
  }
}

walkAndProcessHtml('dist');

console.log('build: dist/ = site/ + public/CNAME + cache-busting');
for (const [asset, version] of Object.entries(versions)) {
  console.log(`  ${asset} -> v=${version}`);
}
