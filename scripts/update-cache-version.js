const fs = require('fs');
const path = require('path');

const appName = process.argv[2] || 'reseptori';
const swPath = path.join(__dirname, '..', 'public', 'sw.js');

// Read the current service worker file
let swContent = fs.readFileSync(swPath, 'utf8');

// Generate a new cache version with timestamp
const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const newCacheName = `${appName}-v${timestamp}`;

// Replace the cache name
swContent = swContent.replace(
  /const CACHE_NAME = '[^']+';/,
  `const CACHE_NAME = '${newCacheName}';`
);

// Write the updated service worker file
fs.writeFileSync(swPath, swContent);

console.log(`Updated cache version to: ${newCacheName}`);
