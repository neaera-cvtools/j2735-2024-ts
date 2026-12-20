import * as bridge from "../src/j2735/r2024/bridge.ts";
import { testVectors } from "./vectors.ts";

testVectors(bridge, "made-up values of the types of every module", "./values.tsv", "uper", 850);
