import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  APPLICATION_SCREENS,
  checkAppArchives,
} from "./check-app-archives.mjs";

function writeArchive(directory, { skip, colorScheme } = {}) {
  mkdirSync(join(directory, "snapshots"), { recursive: true });
  for (const theme of ["light", "dark"])
    for (const [file, prefix, screens] of APPLICATION_SCREENS)
      for (const screen of screens) {
        const slug = screen.replaceAll(" ", "-");
        const id = `${file}.spec.ts > ${prefix} ${theme}: ${screen}::${slug}`;
        if (id === skip) continue;
        writeFileSync(
          join(directory, "snapshots", `${file}-${theme}-${slug}.json`),
          JSON.stringify({
            id,
            viewport: { width: 1440, height: 900 },
            colorScheme: colorScheme ?? theme,
            dom: { type: 0, childNodes: [], id: 1 },
          }),
        );
      }
}

test("rejects a missing archive and a missing screen", () => {
  const directory = mkdtempSync(join(tmpdir(), "visual-archive-check-"));
  try {
    assert.throws(
      () => checkAppArchives(directory),
      /one application snapshot per screen and theme/,
    );
    const [file, prefix, [screen]] = APPLICATION_SCREENS.at(-1);
    writeArchive(directory, {
      skip: `${file}.spec.ts > ${prefix} dark: ${screen}::${screen.replaceAll(" ", "-")}`,
    });
    assert.throws(
      () => checkAppArchives(directory),
      /one application snapshot per screen and theme/,
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("rejects a screen captured in the wrong color scheme", () => {
  const directory = mkdtempSync(join(tmpdir(), "visual-archive-theme-"));
  try {
    writeArchive(directory, { colorScheme: "light" });
    assert.throws(() => checkAppArchives(directory), /dark/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("accepts every named screen in both themes", () => {
  const directory = mkdtempSync(join(tmpdir(), "visual-complete-"));
  try {
    writeArchive(directory);
    checkAppArchives(directory);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
