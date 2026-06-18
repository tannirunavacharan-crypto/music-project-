const { spawn } = require('child_process');
const path = require('path');

const PORT = 5099;
console.log('Spawning server from test_spawn.js with stdio: inherit...');

const serverProcess = spawn(process.execPath, ['server.js'], {
  cwd: path.join(__dirname, '..'),
  env: { ...process.env, PORT: PORT.toString(), NODE_ENV: 'test' },
  stdio: 'inherit',
  shell: false
});

serverProcess.on('error', (err) => {
  console.error('[Error event]:', err);
});

serverProcess.on('close', (code, signal) => {
  console.log('[Close event]:', code, signal);
});

setTimeout(() => {
  console.log('Killing server...');
  serverProcess.kill();
  process.exit(0);
}, 6000);
