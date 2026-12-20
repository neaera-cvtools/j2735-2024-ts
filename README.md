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

`bridge.ts` reaches any type by name, with values as JER text and hex.  `src/cli.ts` runs it from the command line.

The codecs need [`asn1ts-runtime`](https://github.com/neaera-asn1-compiler/asn1ts-runtime).  They import it by a relative path, so clone it
into a folder named `asn1ts-runtime`, next to this one.

## Use

This needs no build.  With Node.js 22.6 or later, this reads a made-up Basic Safety Message:

```
$ npm run --silent codec -- decode MessageFrame.MessageFrame uper 00142503c04080c100fa2768fa971cb31b5f8832050a00000032005a7e7d07d07f7fffa32a640fa0
```

`types` lists the type names.  `encode TYPE uper JSON` does the opposite of `decode`.

```
npm install --no-package-lock
npm test
npm run typecheck
npm run build
```

`build` makes `dist`, with the runtime in it.  `npm pack` makes `dist` into a package.

## License

Copyright 2026 Neaera Consulting LLC.  Licensed under the [Apache License 2.0](LICENSE).  The runtime that `build` puts in `dist` has its own license, the
Apache License 2.0 with the LLVM Exceptions.
