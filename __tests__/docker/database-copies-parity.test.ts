import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

const startScriptPath = resolve(process.cwd(), "docker/start.sh");
const serverPathsPath = resolve(process.cwd(), "../server/utils/constants/paths.ts");
const serverMaintenancePath = resolve(process.cwd(), "../server/utils/constants/maintenance.ts");
const serverSourcePresent = existsSync(serverPathsPath) && existsSync(serverMaintenancePath);

const FOLDER_ASSIGNMENT = "BACKUP_DIR=";
const COPY_ASSIGNMENT = 'BACKUP_FILE="$BACKUP_DIR/';
const STAMP_START = "$(";
const STAMP_END = ")";

function scriptLine(marker: string): string {
  const line = readFileSync(startScriptPath, "utf8")
    .split("\n")
    .map((candidate) => candidate.trim())
    .find((candidate) => candidate.startsWith(marker));
  if (line === undefined) throw new Error(`docker/start.sh has no line starting with ${marker}`);
  return line;
}

function copiesFolder(): string {
  return scriptLine(FOLDER_ASSIGNMENT).slice(FOLDER_ASSIGNMENT.length).replaceAll('"', "");
}

function copyName(): { prefix: string; suffix: string } {
  const name = scriptLine(COPY_ASSIGNMENT).slice(COPY_ASSIGNMENT.length, -1);
  return {
    prefix: name.slice(0, name.indexOf(STAMP_START)),
    suffix: name.slice(name.lastIndexOf(STAMP_END) + STAMP_END.length),
  };
}

describe.skipIf(!serverSourcePresent)("database copies parity (start script <-> server)", () => {
  it("writes the copies into the folder the server counts and prunes", () => {
    expect(copiesFolder()).not.toBe("");
    expect(readFileSync(serverPathsPath, "utf8")).toContain(
      `DEFAULT_DATABASE_COPIES_PATH = env.NODE_ENV === "production" ? "${copiesFolder()}" :`
    );
  });

  it("names a copy the way the server recognises one", () => {
    const { prefix, suffix } = copyName();
    const serverConstants = readFileSync(serverMaintenancePath, "utf8");

    expect(prefix).not.toBe("");
    expect(serverConstants).toContain(`COPY_NAME_PREFIX: "${prefix}"`);
    expect(serverConstants).toContain(`COPY_NAME_SUFFIX: "${suffix}"`);
  });
});

describe.runIf(!serverSourcePresent)("database copies parity (start script <-> server)", () => {
  it.skip("parity skipped: server source unavailable in standalone web CI", () => {
    expect(serverSourcePresent).toBe(false);
  });
});
