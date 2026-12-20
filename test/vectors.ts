// Test helper that checks the values in a data file, one of the .tsv files in this folder.  It checks each line
// through the text interface in bridge.ts, which takes a type name and text and returns a JSON object.  A line has
// four columns, separated by tabs: the type name (Module.Type), a value encoded in hex, the same value in JER, and a
// JSON array of the constraint violations that the bridge has to report for that value.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseJson, writeJson } from "../../asn1ts-runtime/src/index.ts";
import type { JsonObject } from "../../asn1ts-runtime/src/index.ts";

/** The two functions of bridge.ts that the tests use */
export interface Bridge {
  decode(type: string, encoding: string, hex: string, strict: boolean): string;
  encode(type: string, encoding: string, json: string, strict: boolean): string;
}

// Checks one line: decodes the hex and compares the result with the expected JER and violations, then encodes the
// JER and compares the result with the hex.  Returns a description of the first difference, or undefined if there
// is none.
function check(bridge: Bridge, encoding: string, type: string, hex: string, jer: string,
  violations: string): string | undefined {
  const decoded = parseJson(bridge.decode(type, encoding, hex, false)) as JsonObject;
  if (decoded.get("ok") !== true) return `not read: ${String(decoded.get("error"))}`;
  // Parse and write the decoded JER again, so that spacing and number format don't count.  parseJson keeps
  // integers of any size exact.
  const value = writeJson(parseJson(String(decoded.get("value"))));
  if (value !== jer) return `read as ${value}, not ${jer}`;
  const found = writeJson(decoded.get("violations") ?? null);
  if (found !== violations) return `violations ${found}, not ${violations}`;

  const encoded = parseJson(bridge.encode(type, encoding, jer, false)) as JsonObject;
  if (encoded.get("ok") !== true) return `not written: ${String(encoded.get("error"))}`;
  return encoded.get("value") === hex ? undefined : `written as ${String(encoded.get("value"))}, not ${hex}`;
}

/**
 * Adds one test, called `name`, that checks every line of `file` (a path relative to this folder) with `encoding`,
 * "uper" or "oer".  The test also fails if the file has values of fewer than `minimumTypes` types, so that a file
 * that is cut short is noticed.
 */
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
