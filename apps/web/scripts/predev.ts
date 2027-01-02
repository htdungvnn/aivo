import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, unlinkSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname);
const url = new URL(process.env.VITE_DEV_URL ?? "http://localhost:5188/");
const port = url.port || (url.protocol === "https:" ? "443" : "80");
const host = url.hostname;

type ViteLockRecord = { command: string; root: string; pid: number };

function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

function terminate(pid: number): void {
  if (pid === process.pid) return;
  try {
    process.kill(pid, "SIGTERM");
  } catch {
    return;
  }
  const deadline = Date.now() + 3000;
  while (Date.now() < deadline && isAlive(pid)) {
    spawnSync("sleep", ["0.1"]);
  }
  if (isAlive(pid)) {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      // Process exited between checks.
    }
  }
}

function lsofListeners(targetPort: string): number[] {
  const result = spawnSync(
    "lsof",
    ["-nP", "-iTCP:" + targetPort, "-sTCP:LISTEN", "-t"],
    {
      encoding: "utf8",
    },
  );
  if (result.status !== 0) return [];
  return [
    ...new Set(result.stdout.split(/\s+/).filter(Boolean).map(Number)),
  ].filter((pid) => Number.isInteger(pid) && pid > 0 && pid !== process.pid);
}

function readViteLocks(): { path: string; record: ViteLockRecord }[] {
  const lockDir = join(root, "node_modules", ".vite", "lock");
  if (!existsSync(lockDir)) return [];
  const locks: { path: string; record: ViteLockRecord }[] = [];
  for (const file of readdirSync(lockDir)) {
    if (!file.endsWith(".json")) continue;
    const path = join(lockDir, file);
    try {
      const record: unknown = JSON.parse(readFileSync(path, "utf8"));
      if (
        typeof record === "object" &&
        record !== null &&
        "command" in record &&
        record.command === "dev" &&
        "root" in record &&
        record.root === root &&
        "pid" in record &&
        typeof record.pid === "number" &&
        Number.isInteger(record.pid) &&
        record.pid > 0
      ) {
        locks.push({ path, record: record as ViteLockRecord });
      }
    } catch {
      // Ignore malformed or removed lock files.
    }
  }
  return locks;
}

const locks = readViteLocks();
const pids = new Set<number>([
  ...lsofListeners(port),
  ...locks.map(({ record }) => record.pid),
]);

for (const pid of pids) {
  console.log(
    `[predev] Stopping existing Vite process ${pid} (${host}:${port})`,
  );
  terminate(pid);
}

for (const { path, record } of locks) {
  if (!isAlive(record.pid)) {
    try {
      unlinkSync(path);
    } catch {
      // Lock already removed by Vite.
    }
  }
}
