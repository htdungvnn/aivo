const { spawnSync } = require('node:child_process');

const targetPort = Number(process.env.METRO_PORT || 8081);

function getListeningPids() {
  const result = spawnSync('lsof', ['-nP', `-iTCP:${targetPort}`, '-sTCP:LISTEN', '-t'], {
    encoding: 'utf8',
  });
  if (result.error || result.status !== 0) return [];
  return [...new Set(result.stdout.split('\n').map((line) => line.trim()).filter(Boolean))]
    .map(Number)
    .filter((pid) => Number.isInteger(pid) && pid > 0);
}

function getExpoDescendants(rootPids) {
  const result = spawnSync('ps', ['-eo', 'pid=,ppid=,command='], { encoding: 'utf8' });
  if (result.error || result.status !== 0) return new Set();

  const rows = result.stdout
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = /^(\d+)\s+(\d+)\s+(.*)$/.exec(line);
      return match ? { pid: Number(match[1]), ppid: Number(match[2]), command: match[3] } : null;
    })
    .filter(Boolean);

  const childrenByParent = new Map();
  for (const row of rows) {
    const list = childrenByParent.get(row.ppid) ?? [];
    list.push(row);
    childrenByParent.set(row.ppid, list);
  }

  const descendants = new Set();
  const queue = [...rootPids];
  while (queue.length > 0) {
    const parent = queue.shift();
    for (const child of childrenByParent.get(parent) ?? []) {
      if (/expo|metro/i.test(child.command)) {
        descendants.add(child.pid);
        queue.push(child.pid);
      }
    }
  }
  return descendants;
}

const listeningPids = getListeningPids();
if (listeningPids.length > 0) {
  const pids = new Set([...listeningPids, ...getExpoDescendants(listeningPids)]);
  console.log(`[clear-metro] stopping stale Metro/Expo process(es): ${[...pids].join(', ')}`);
  spawnSync('kill', [...pids], { stdio: 'inherit' });
  spawnSync('kill', ['-KILL', ...pids], { stdio: 'ignore' });

  const stillListening = getListeningPids();
  if (stillListening.length > 0) {
    console.error(`[clear-metro] port ${targetPort} is still in use by: ${stillListening.join(', ')}`);
    process.exit(1);
  }
} else {
  console.log(`[clear-metro] port ${targetPort} is free`);
}
