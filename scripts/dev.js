const { spawn } = require('node:child_process');
const path = require('node:path');

const repoRoot = __dirname + '/..';

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: repoRoot,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    child.on('error', reject);
    child.on('exit', (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`${path.basename(command)} exited with ${signal ?? code}`));
    });
  });
}

async function main() {
  await run(process.execPath, [path.join(__dirname, 'clear-metro.js')]);
  await run('pnpm', ['exec', 'turbo', 'run', 'dev']);
}

main().catch((error) => {
  console.error(`[dev] ${error.message}`);
  process.exit(1);
});
