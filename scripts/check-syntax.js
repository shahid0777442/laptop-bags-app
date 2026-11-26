// Runs "node --check" on every JavaScript file. Fails on any syntax error.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

let count = 0;
for (const dir of ['src', 'public', 'test', 'scripts']) {
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    execFileSync(process.execPath, ['--check', path.join(dir, file)], { stdio: 'inherit' });
    count++;
  }
}
console.log(`Syntax OK: ${count} files`);
