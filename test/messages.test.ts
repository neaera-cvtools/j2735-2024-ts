import * as bridge from "../src/j2735/r2024/bridge.ts";
import { testVectors } from "./vectors.ts";

testVectors(bridge, "made-up messages", "./messages.tsv", "uper", 50);
