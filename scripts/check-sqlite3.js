const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ensureDependencies = () => {
  const deps = ['express'];
  const missing = deps.filter((dep) => {
    try {
      require.resolve(dep);
      return false;
    } catch {
      return true;
    }
  });

  if (missing.length) {
    console.warn(`Missing dependencies: ${missing.join(', ')}; installing`);
    try {
      execSync('npm install', { stdio: 'inherit' });
    } catch (err) {
      console.error('npm install failed', err);
    }
  }
};

const ensureSqliteBinding = () => {
  const bindingDir = path.join(__dirname, '..', 'node_modules', 'sqlite3', 'lib', 'binding');
  const abi = process.versions.modules;
  const platform = process.platform;
  const arch = process.arch;
  const bindingPath = path.join(bindingDir, `node-v${abi}-${platform}-${arch}`, 'node_sqlite3.node');

  if (!fs.existsSync(bindingPath)) {
    console.warn(`sqlite3 binding for ABI ${abi} not found; attempting to rebuild`);
    try {
      execSync('npm rebuild sqlite3', { stdio: 'inherit' });
    } catch (err) {
      console.warn('Rebuild failed, attempting fresh install', err);
      try {
        execSync('npm install sqlite3', { stdio: 'inherit' });
      } catch (installErr) {
        console.error('sqlite3 install failed', installErr);
      }
    }
  }
};

ensureDependencies();
ensureSqliteBinding();
