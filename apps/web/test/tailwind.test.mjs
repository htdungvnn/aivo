import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";

const root = new URL("../", import.meta.url);

test("web styling uses compiled Tailwind, not legacy component stylesheets or a CDN", async () => {
  const config = await readFile(new URL("vite.config.ts", root), "utf8");
  const css = await readFile(new URL("src/index.css", root), "utf8");
  assert.match(config, /@tailwindcss\/vite/);
  assert.match(config, /tailwindcss\(\)/);
  assert.match(css, /@import ["']tailwindcss["']/);
  assert.match(css, /@theme/);
  for (const directory of ["src", "src/auth", "src/landing"]) {
    const files = await readdir(new URL(directory, root));
    assert.deepEqual(
      files.filter((name) => name.endsWith(".css") && name !== "index.css"),
      [],
    );
    for (const name of files.filter((name) => name.endsWith(".tsx"))) {
      const source = await readFile(
        new URL(`${directory}/${name}`, root),
        "utf8",
      );
      assert.doesNotMatch(
        source,
        /(?:cdn\.tailwindcss|@tailwindcss\/browser|dangerouslySetInnerHTML)/,
      );
    }
  }
});
