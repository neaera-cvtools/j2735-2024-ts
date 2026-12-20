// Checks the values of a file through the bridge.  Each line is a type, a value in UPER, the same value in JER, and
// the violations that its constraint check has to report, as a JSON array.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseJson, writeJson } from "../../asn1ts-runtime/src/index.ts";
import type { JsonObject } from "../../asn1ts-runtime/src/index.ts";
import { decode, encode } from "../src/j2735/r2024/bridge.ts";

// What isn't as it has to be, or undefined
function check(type: string, uper: string, jer: string, violations: string): string | undefined {
  const decoded = parseJson(decode(type, "uper", uper, false)) as JsonObject;
  if (decoded.get("ok") !== true) return `not read: ${String(decoded.get("error"))}`;
  // Parsed and written again, so that only the values count, with integers of any size
  const value = writeJson(parseJson(String(decoded.get("value"))));
  if (value !== jer) return `read as ${value}, not ${jer}`;
  const found = writeJson(decoded.get("violations") ?? null);
  if (found !== violations) return `violations ${found}, not ${violations}`;

  const encoded = parseJson(encode(type, "uper", jer, false)) as JsonObject;
  if (encoded.get("ok") !== true) return `not written: ${String(encoded.get("error"))}`;
  return encoded.get("value") === uper ? undefined : `written as ${String(encoded.get("value"))}, not ${uper}`;
}

/** A test that every value of the file, of at least this many types, is read and written as it is there */
export function testVectors(name: string, file: string, minimumTypes: number): void {
  test(name, () => {
    const lines = readFileSync(new URL(file, import.meta.url), "utf8").split(/\r?\n/).filter((line) => line.length > 0);
    const types = new Set<string>();
    const failures: string[] = [];
    for (const line of lines) {
      const [type, uper, jer, violations] = line.split("\t") as [string, string, string, string];
      types.add(type);
      const failure = check(type, uper, jer, violations);
      if (failure !== undefined) failures.push(`${type} ${uper.substring(0, 40)}: ${failure}`.substring(0, 400));
    }
    assert.ok(types.size >= minimumTypes, `${types.size} types`);
    assert.deepEqual(failures.slice(0, 40), [], `${failures.length} of ${lines.length}`);
  });
}
