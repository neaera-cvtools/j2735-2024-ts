# j2735-2024-ts

A TypeScript library that encodes and decodes SAE J2735 2024 messages and checks their constraints.  It handles every message type
that a J2735 MessageFrame can carry, not only common ones such as Basic Safety Messages and MapData.  The code was generated from
the ASN.1 of the standard by asn1jvm, [Neaera Consulting's in-house ASN.1 Compiler](https://github.com/neaera-asn1-compiler).  The
web tool [PCAP Decoder](https://cvtools.neaeraconsulting.com/pcap-decoder) uses it to decode the J2735 messages in pcap files.

It handles two encodings:

- **UPER** (Unaligned Packed Encoding Rules), the compact binary encoding that J2735 messages are sent in.
- **JER** (JSON Encoding Rules)

## What's in it

`src/j2735/r2024` has one folder for each ASN.1 module of the standard.  Every module is there, including `MessageFrame`,
`BasicSafetyMessage`, `MapData` and `SPAT`.  A folder has one file for each type in that module, and four files that cover all its
types:

| File | What it holds |
|---|---|
| `index.ts` | The TypeScript types |
| `UperCodec.ts` | The UPER codec of each type |
| `JerCodec.ts` | The JER codec of each type |
| `Checks.ts` | The constraint check of each type, such as the range of a number or the size of a list |

In the last three files, the codec or check of a type has the same name as the type, for example `UperCodec.MessageFrame`.

An ENUMERATED type with an extension marker has one more constant, `$unknown`.  An item that a later version of the standard
added is read as this constant, so the rest of the message can still be read.  It can't be encoded.  A `switch` that lists every item
of such a type needs a case for it.

`bridge.ts` is a text interface for code that doesn't know the types in advance.  Its functions take the name of a type
(`Module.Type`, for example `MessageFrame.MessageFrame`) and a value as text, JER or UPER in hex, and return a JSON object.
`src/cli.ts` is a command line tool that calls these functions.

The library needs the runtime [`asn1ts-runtime`](https://github.com/neaera-asn1-compiler/asn1ts-runtime).  The code imports the
runtime by a relative path, so clone the runtime into a folder named `asn1ts-runtime` beside this one.

## Use

### The command line

The command line tool runs without a build, with Node.js 22.6 or later.  This command decodes a made-up Basic Safety Message:

```
$ npm run --silent codec -- decode MessageFrame.MessageFrame uper 00142503c04080c100fa2768fa971cb31b5f8832050a00000032005a7e7d07d07f7fffa32a640fa0
```

It prints one JSON object, `{"ok":true,"value":...}` with the message in JER, or `{"ok":false,"error":...}`.  The other commands:

- `types` lists the type names.
- `encode TYPE uper JSON` encodes a JER value as UPER in hex.
- An argument that starts with `@`, such as `@message.json`, is read from that file.

### TypeScript

Import the type from `index.ts`, and its codecs and check from the other files of its module:

```ts
import { Jer, Uper, checkConstraints } from "../asn1ts-runtime/src/index.ts";
import * as Checks from "./src/j2735/r2024/MessageFrame/Checks.ts";
import * as JerCodec from "./src/j2735/r2024/MessageFrame/JerCodec.ts";
import * as UperCodec from "./src/j2735/r2024/MessageFrame/UperCodec.ts";

const frame = Uper.decodeHex(UperCodec.MessageFrame, "00142503c04080c100fa2768fa971cb31b5f8832050a00000032005a7e7d07d07f7fffa32a640fa0");
if (frame.value.kind === "BasicSafetyMessage") {
  console.log(frame.value.value.coreData.lat);            // 422382638
}
console.log(Jer.encode(JerCodec.MessageFrame, frame));    // {"messageId":20,"value":{"coreData":...
console.log(Uper.encodeHex(UperCodec.MessageFrame, frame));
console.log(checkConstraints(Checks.MessageFrame, frame)); // [], or a description of each violation
```

The functions of `bridge.ts` take and return text:

- `decode(type, encoding, hex, strict)` decodes a value in hex and returns `{"ok":true,"value":...,"violations":[...]}`, where
  the value is JER text.
- `encode(type, encoding, json, strict)` does the opposite: it encodes JER and returns the hex as the value.
- `types()` returns the names of all the types, as a JSON array.

The encoding is `uper`.  When `strict` is true, a value outside the root of an extensible constraint counts as a violation.

## Build and test

```
npm install --no-package-lock
npm test
npm run typecheck
npm run build
```

`npm run build` compiles the library into `dist`, with a copy of the runtime.  `npm pack` then makes a package of `dist`.

The tests need nothing outside this project except the runtime:

- `messages.test.ts` decodes and encodes 125 messages in UPER and JER, and checks their constraints.
- `values.test.ts` does the same with 4,739 values of 887 types.
- `types.test.ts` uses the types and codecs as in the example above.
- `cli.test.ts` runs the command line tool.

The messages and values in the tests are made up, and most of their content is random.

## License

Copyright 2026 Neaera Consulting LLC.  Licensed under the [Apache License 2.0](LICENSE).  The copy of the runtime that
`npm run build` puts in `dist` has its own license, the Apache License 2.0 with the LLVM Exceptions.
