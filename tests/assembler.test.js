"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { translate, describeFields } = require("../src/assembler");
const { encodeInstruction, describeBytes } = require("../src/binary");
const source = require("./specification.json");

test("variant 18 specification fields", () => {
  assert.deepEqual(translate(source).map(describeFields), [
    "A=19, B=896, C=38",
    "A=8, B=395, C=815, D=152",
    "A=4, B=791, C=477, D=873",
    "A=61, B=583, C=363",
  ]);
});

test("variant 18 specification bytes", () => {
  const encoded = translate(source).map(encodeInstruction);
  assert.deepEqual(encoded.map(describeBytes), [
    "0x13, 0xE0, 0x30, 0x01, 0x00, 0x00",
    "0xC8, 0x62, 0x78, 0x19, 0x98, 0x00",
    "0xC4, 0xC5, 0xE8, 0x0E, 0x69, 0x03",
    "0xFD, 0x91, 0x58, 0x0B",
  ]);
  assert.equal(Buffer.concat(encoded).length, 22);
});
