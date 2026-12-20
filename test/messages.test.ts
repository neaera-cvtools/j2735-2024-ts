// Tests the codec on made-up messages of every message type, and a few of their parts, from messages.tsv, in
// UPER.  See vectors.ts for the file format.
import * as bridge from "../src/j2735/r2024/bridge.ts";
import { testVectors } from "./vectors.ts";

testVectors(bridge, "made-up messages", "./messages.tsv", "uper", 50);
