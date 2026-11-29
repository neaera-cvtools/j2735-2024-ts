#!/usr/bin/env node
// The codec from the command line, with the functions of the bridge: values are JER text and hex, and each
// command prints a JSON object, {"ok":true,"value":...} or {"ok":false,"error":...}.
import { readFileSync } from "node:fs";
import { decode, encode, types } from "./j2735/r2024/bridge.ts";

const USAGE = `Usage:
  types                             the names of the types, Module.Type
  decode TYPE ENCODING HEX          hex to JER; ENCODING is uper or oer
  encode TYPE ENCODING JSON|@FILE   JER to hex`;

// An argument, or the text of the file it names after an @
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
