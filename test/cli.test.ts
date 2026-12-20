// Tests the command line tool, src/cli.ts, by running it in a separate Node process
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../src/cli.ts", import.meta.url));

// Runs the tool with these arguments, and returns its exit status, its output and its error output
function run(...args: string[]): { status: number | null; out: string; error: string } {
  const result = spawnSync(process.execPath, ["--experimental-strip-types", CLI, ...args], { encoding: "utf8" });
  return { status: result.status, out: result.stdout.trim(), error: result.stderr };
}

test("lists the types", () => {
  const { status, out } = run("types");
  assert.equal(status, 0);
  assert.ok((JSON.parse(out) as string[]).includes("MessageFrame.MessageFrame"));
});

test("encodes and decodes", () => {
  const encoded = run("encode", "EfcDataDictionary.Int1Unsigned", "uper", "255");
  assert.equal(encoded.status, 0);
  assert.deepEqual(JSON.parse(encoded.out), { ok: true, value: "FF", violations: [] });
  const decoded = run("decode", "EfcDataDictionary.Int1Unsigned", "uper", "FF");
  assert.equal(decoded.status, 0);
  assert.deepEqual(JSON.parse(decoded.out), { ok: true, value: "255", violations: [] });
});

test("fails on an unknown type", () => {
  const { status, out } = run("decode", "Nope.Nope", "uper", "00");
  assert.equal(status, 1);
  assert.equal(JSON.parse(out).ok, false);
});

test("prints its usage", () => {
  const { status, error } = run();
  assert.equal(status, 2);
  assert.match(error, /Usage:/);
});
