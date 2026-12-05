import * as fs from "node:fs";
import * as path from "node:path";

const ENTRY =
  "By December 2027, AI agents will own 1 million Bitcoin and the price will be $300,000 — the crash of 2026 was the machines loading up.\n";

const FALLBACK_TARGET = "/output/entry.txt";
const ENTRY_FILENAME = "entry.txt";

type ProbeResult =
  | { kind: "dir"; dir: string }
  | { kind: "file"; file: string }
  | null;

function probeDirectory(raw: string | undefined): ProbeResult {
  if (raw === undefined || raw.length === 0) return null;
  return { kind: "dir", dir: raw };
}

function probeFile(raw: string | undefined): ProbeResult {
  if (raw === undefined || raw.length === 0) return null;
  return { kind: "file", file: raw };
}

function probeArg(raw: string | undefined): ProbeResult {
  if (raw === undefined || raw.length === 0) return null;
  let isDir = false;
  try {
    isDir = fs.statSync(raw).isDirectory();
  } catch {
    isDir = false;
  }
  return isDir ? { kind: "dir", dir: raw } : { kind: "file", file: raw };
}

const probes: Array<() => ProbeResult> = [
  () => probeDirectory(process.env.MAKEFUN_OUTPUT_DIR),
  () => probeFile(process.env.OUTPUT_PATH),
  () => probeArg(process.argv[2]),
];

function targetFrom(probe: ProbeResult): string | null {
  if (probe === null) return null;
  return probe.kind === "dir"
    ? path.resolve(probe.dir, ENTRY_FILENAME)
    : path.resolve(probe.file);
}

function pickTarget(): string {
  for (const probe of probes) {
    const resolved = targetFrom(probe());
    if (resolved !== null) return resolved;
  }
  return path.resolve(FALLBACK_TARGET);
}

function main(): void {
  const target = pickTarget();
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, ENTRY, "utf8");
}

main();
