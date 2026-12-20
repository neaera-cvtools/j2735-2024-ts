// Checks the values of a file through the bridge.  Each line is a type, a value in hex, the same value in JER, and
// the violations that its constraint check has to report, as a JSON array.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseJson, writeJson } from "../../asn1ts-runtime/src/index.ts";
import type { JsonObject } from "../../asn1ts-runtime/src/index.ts";

/** The functions of bridge.ts */
export interface Bridge {
  decode(type: string, encoding: string, hex: string, strict: boolean): string;
  encode(type: string, encoding: string, json: string, strict: boolean): string;
}

// What isn't as it has to be, or undefined
function check(bridge: Bridge, encoding: string, type: string, hex: string, jer: string,
  violations: string): string | undefined {
  const decoded = parseJson(bridge.decode(type, encoding, hex, false)) as JsonObject;
  if (decoded.get("ok") !== true) return `not read: ${String(decoded.get("error"))}`;
  // Parsed and written again, so that only the values count, with integers of any size
  const value = writeJson(parseJson(String(decoded.get("value"))));
  if (value !== jer) return `read as ${value}, not ${jer}`;
  const found = writeJson(decoded.get("violations") ?? null);
  if (found !== violations) return `violations ${found}, not ${violations}`;

  const encoded = parseJson(bridge.encode(type, encoding, jer, false)) as JsonObject;
  if (encoded.get("ok") !== true) return `not written: ${String(encoded.get("error"))}`;
  return encoded.get("value") === hex ? undefined : `written as ${String(encoded.get("value"))}, not ${hex}`;
}

/** A test that every value of the file, of at least this many types, is read and written as it is there */
export function testVectors(bridge: Bridge, name: string, file: string, encoding: string, minimumTypes: number): void {
  test(name, () => {
    const lines = readFileSync(new URL(file, import.meta.url), "utf8").split(/\r?\n/).filter((line) => line.length > 0);
    const types = new Set<string>();
    const failures: string[] = [];
    for (const line of lines) {
      const [type, hex, jer, violations] = line.split("\t") as [string, string, string, string];
      types.add(type);
      const failure = check(bridge, encoding, type, hex, jer, violations);
      if (failure !== undefined) failures.push(`${type} ${hex.substring(0, 40)}: ${failure}`.substring(0, 400));
    }
    assert.ok(types.size >= minimumTypes, `${types.size} types`);
    assert.deepEqual(failures.slice(0, 40), [], `${failures.length} of ${lines.length}`);
  });
}
