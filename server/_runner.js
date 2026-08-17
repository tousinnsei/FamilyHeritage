// Persistently runs the FamilyHeritage API server; output goes to server.out.log / server.err.log
const { spawn } = require('child_process');
const child = spawn(process.execPath, ['index.js'], { cwd: __dirname, stdio: ['ignore', 'pipe', 'pipe'] });
child.stdout.on('data', (d) => process.stdout.write(d));
child.stderr.on('data', (d) => process.stderr.write(d));
child.on('exit', (code, sig) => { console.log('[runner] server exited', code, sig); process.exit(0); });
process.on('SIGTERM', () => { try { child.kill('SIGKILL'); } catch (e) {} process.exit(0); });
setInterval(() => {}, 1000);
