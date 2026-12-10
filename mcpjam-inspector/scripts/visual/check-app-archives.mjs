import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const APPLICATION_SCREENS = [
  ["app", "inspector", ["connections", "add-server", "playground"]],
  [
    "product",
    "product",
    ["project-overview", "tools-result", "chat-app", "eval-failure"],
  ],
  ["swarm", "product", ["swarm-overview", "swarm-personas", "swarm-sessions"]],
  ["tool-errors", "product", ["tool-error"]],
  ["swarm-authoring", "product", ["swarm-empty", "swarm-create"]],
  [
    "task-accounts",
    "product",
    ["task account panel", "task form input", "task url input"],
  ],
];
export const APPLICATION_SCREEN_COUNT = APPLICATION_SCREENS.reduce(
  (count, [, , screens]) => count + screens.length,
  0,
);

export function checkAppArchives(directory) {
  const snapshotDirectory = join(directory, "snapshots");
  const snapshots = new Map(
    (existsSync(snapshotDirectory) ? readdirSync(snapshotDirectory) : [])
      .filter((name) => name.endsWith(".json"))
      .map((name) => {
        const snapshot = JSON.parse(
          readFileSync(join(snapshotDirectory, name), "utf8"),
        );
        return [snapshot.id, snapshot];
      }),
  );
  assert.equal(
    snapshots.size,
    APPLICATION_SCREEN_COUNT * 2,
    "Expected one application snapshot per screen and theme",
  );
  for (const theme of ["light", "dark"]) {
    for (const [file, prefix, screens] of APPLICATION_SCREENS)
      for (const screen of screens) {
        const slug = screen.replaceAll(" ", "-");
        const id = `${file}.spec.ts > ${prefix} ${theme}: ${screen}::${slug}`;
        const snapshot = snapshots.get(id);
        assert.ok(snapshot, `Missing snapshot ${id}`);
        assert.equal(snapshot.colorScheme, theme);
        assert.deepEqual(snapshot.viewport, { width: 1440, height: 900 });
        assert.ok(snapshot.dom, "Missing DOM snapshot");
      }
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  checkAppArchives(
    process.argv[2] ?? ".playwright/visual-results/uiverify-archive",
  );
  process.stdout.write(
    `Verified ${APPLICATION_SCREEN_COUNT * 2} application snapshots across ${APPLICATION_SCREEN_COUNT} screens in light and dark.\n`,
  );
}
