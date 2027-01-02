import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const appRoot = resolve(import.meta.dirname, "..");
const source = resolve(appRoot, "../../docs/features/policy.md");
const target = resolve(appRoot, "src/content/policy.md");

if (existsSync(source)) {
  mkdirSync(dirname(target), { recursive: true });
  if (
    !existsSync(target) ||
    readFileSync(target, "utf8") !== readFileSync(source, "utf8")
  ) {
    copyFileSync(source, target);
  }
}
