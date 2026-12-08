const { spawn } = require('node:child_process');

const children = [];

function launch(name, args) {
  const proc = spawn('npm', args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  proc.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  children.push(proc);
  return proc;
}

launch('server', ['--prefix', 'server', 'run', 'dev']);
launch('client', ['--prefix', 'client', 'run', 'dev']);

function shutdown() {
  for (const child of children) {
    child.kill('SIGINT');
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
