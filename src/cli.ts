#!/usr/bin/env node
// Command line tool: lists the type names, or converts one value between JER and UPER in hex.  Run it with no
// arguments to see the usage.  It prints one JSON object, {"ok":true,"value":...} or {"ok":false,"error":...}, and
// exits with 1 on an error or 2 on bad arguments.
import { readFileSync } from "node:fs";
import { decode, encode, types } from "./j2735/r2024/bridge.ts";

const USAGE = `Usage:
  types                         the names of the types, Module.Type
  decode TYPE uper HEX|@FILE    UPER in hex to JER
  encode TYPE uper JSON|@FILE   JER to UPER in hex`;

// Returns the argument itself, or, if it starts with @, the contents of the file it names (@message.json)
function text(argument: string): string {
  return argument.startsWith("@") ? readFileSync(argument.slice(1), "utf8") : argument;
}

const [command, type, encoding, input, ...rest] = process.argv.slice(2);
let result: string;
if (command === "types" && type === undefined) {
  result = types();
} else if (command === "decode" && input !== undefined && rest.length === 0) {
  result = decode(type!, encoding!, text(input), false);
} else if (command === "encode" && input !== undefined && rest.length === 0) {
  result = encode(type!, encoding!, text(input), false);
} else {
  console.error(USAGE);
  process.exit(2);
}
console.log(result);
if (result.startsWith('{"ok":false')) process.exitCode = 1;
