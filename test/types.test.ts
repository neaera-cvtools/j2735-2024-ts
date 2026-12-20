// Tests the generated TypeScript types and codecs directly, without bridge.ts.  It decodes a message, reads its
// fields through the types, encodes it as UPER and JER, and checks its constraints.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Jer, Uper, checkConstraints } from "../../asn1ts-runtime/src/index.ts";
import * as Checks from "../src/j2735/r2024/MessageFrame/Checks.ts";
import type { MessageFrame } from "../src/j2735/r2024/MessageFrame/index.ts";
import * as JerCodec from "../src/j2735/r2024/MessageFrame/JerCodec.ts";
import * as UperCodec from "../src/j2735/r2024/MessageFrame/UperCodec.ts";

// A MessageFrame that holds a Basic Safety Message (BSM), in UPER
const HEX = "00142503C04080C100FA2768FA971CB31B5F8832050A00000032005A7E7D07D07F7FFFA32A640FA0";

function read(): MessageFrame {
  return Uper.decodeHex(UperCodec.MessageFrame, HEX);
}

test("a message is read and written", () => {
  const frame = read();
  assert.equal(frame.messageId, 20);
  assert.ok(frame.value.kind === "BasicSafetyMessage");
  assert.equal(frame.value.value.coreData.lat, 422382638);
  assert.equal(Uper.encodeHex(UperCodec.MessageFrame, frame).toUpperCase(), HEX);
  assert.deepEqual(checkConstraints(Checks.MessageFrame, frame), []);

  const jer = Jer.encode(JerCodec.MessageFrame, frame);
  assert.match(jer, /^\{"messageId":20,"value":\{"coreData":/);
  assert.deepEqual(Jer.decode(JerCodec.MessageFrame, jer), frame);
});

test("a value out of its range is reported, and isn't written", () => {
  const frame = read();
  assert.ok(frame.value.kind === "BasicSafetyMessage");
  const bsm = frame.value.value;
  const wrong: MessageFrame = {
    ...frame,
    value: { kind: "BasicSafetyMessage", value: { ...bsm, coreData: { ...bsm.coreData, msgCnt: 128 } } },
  };
  const violations = checkConstraints(Checks.MessageFrame, wrong);
  assert.equal(violations.length, 1, violations.join("\n"));
  assert.match(violations[0]!, /msgCnt: 128/);
  assert.throws(() => Uper.encodeHex(UperCodec.MessageFrame, wrong));
});

test("a message that is cut short isn't read", () => {
  assert.throws(() => Uper.decodeHex(UperCodec.MessageFrame, HEX.substring(0, 20)));
});
