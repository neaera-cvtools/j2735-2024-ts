// Round trips the value in example.json: {"type": "Module.Type", "encoding": "uper", "value": its JER, "hex": its
// encoding}.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parseJson, writeJson } from "../../asn1ts-runtime/src/index.ts";
import type { JsonObject, JsonValue } from "../../asn1ts-runtime/src/index.ts";
import { decode, encode } from "../src/j2735/r2024/bridge.ts";

const file = new URL("./example.json", import.meta.url);

function ok(result: string): JsonObject {
  const node = parseJson(result) as JsonObject;
  assert.equal(node.get("ok"), true, result);
  return node;
}

function text(value: JsonValue | undefined): string {
  assert.equal(typeof value, "string");
  return value as string;
}

test("the example round trips", { skip: existsSync(file) ? false : "No example.json" }, () => {
  const example = parseJson(readFileSync(file, "utf8")) as JsonObject;
  const type = text(example.get("type"));
  const encoding = text(example.get("encoding"));

  const hex = text(ok(encode(type, encoding, writeJson(example.get("value") ?? null), false)).get("value"));
  if (example.has("hex")) assert.equal(hex, text(example.get("hex")).toUpperCase(), "The hex in example.json");
  const decoded = text(ok(decode(type, encoding, hex, false)).get("value"));
  const again = text(ok(encode(type, encoding, decoded, false)).get("value"));
  assert.equal(again, hex, "The hex of the value read back");
});
