const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname);
const outputDir = path.join(rootDir, 'www');
const exclude = new Set(['android', 'node_modules', 'www', '.git', 'build.js', 'package.json', 'package-lock.json', 'capacitor.config.json']);

function copyDir(srcDir, destDir) {
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (exclude.has(entry.name)) {
      continue;
    }

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

if (fs.existsSync(outputDir)) {
  fs.rmSync(outputDir, { recursive: true, force: true });
}

copyDir(rootDir, outputDir);
console.log('Web assets copied to www/');
