# j2735-2024-ts

The types and codecs of SAE J2735 2024, in TypeScript.  asn1jvm, [Neaera Consulting](https://neaeraconsulting.com)'s in-house
ASN.1 compiler, generated them from the standard's ASN.1.  [`pcap-decoders`](https://github.com/neaera-cvtools/pcap-decoders) uses them
to decode the J2735 layer, and to check its constraints.

## What's in it

`src/j2735/r2024` has a folder for each ASN.1 module, including `MessageFrame`, `BasicSafetyMessage`, `MapData` and `SPAT`.  Each
folder has a file for each type, and these:

| File | What it is |
|---|---|
| `UperCodec.ts` | UPER, which J2735 uses |
| `JerCodec.ts` | JER, the JSON encoding |
| `Checks.ts` | The constraints of the types |

`bridge.ts` reaches any type by name, with values as JER text and UPER in hex.  `src/cli.ts` runs it from the command line.

The codecs need [`asn1ts-runtime`](https://github.com/neaera-asn1-compiler/asn1ts-runtime).  They import it by a relative path, so clone it
into a folder named `asn1ts-runtime`, next to this one.

## Use

This needs no build.  With Node.js 22.6 or later, this reads a made-up Basic Safety Message:

```
$ npm run --silent codec -- decode MessageFrame.MessageFrame uper 00142503c04080c100fa2768fa971cb31b5f8832050a00000032005a7e7d07d07f7fffa32a640fa0
```

`types` lists the type names.  `encode TYPE uper JSON` does the opposite of `decode`.

In TypeScript, each module has its types in `index.ts`, and the codecs and checks of a type have its name:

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

## Build and test

```
npm install --no-package-lock
npm test
npm run typecheck
npm run build
```

`build` makes `dist`, with the runtime in it.  `npm pack` makes `dist` into a package.

The tests need nothing from outside the project but the runtime:

- `messages.test.ts` reads and writes 125 messages in UPER and JER, and checks their constraints.
- `values.test.ts` does the same with 4,739 values of 887 types.
- `types.test.ts` uses the types and codecs as above, and `cli.test.ts` the command line.

The messages and values are made up, and most of what is in them is random.

## License

Copyright 2026 Neaera Consulting LLC.  Licensed under the [Apache License 2.0](LICENSE).  The runtime that `build` puts in `dist` has its own license, the
Apache License 2.0 with the LLVM Exceptions.
