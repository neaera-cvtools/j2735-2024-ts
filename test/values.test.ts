// Tests the codec on made-up values of every type, from values.tsv, in UPER.  See vectors.ts for the file format.
import * as bridge from "../src/j2735/r2024/bridge.ts";
import { testVectors } from "./vectors.ts";

testVectors(bridge, "made-up values of every type", "./values.tsv", "uper", 850);
