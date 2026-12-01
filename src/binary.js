"use strict";

const { OPCODE_BITS } = require("./isa");
const BYTE_BITS = 8n;
const BYTE_MASK = 0xffn;

function encodeInstruction({ format, operands }) {
  let word = BigInt(format.opcode);
  let shift = BigInt(OPCODE_BITS);
  for (const [index, [, bits]] of format.operands.entries()) {
    word |= BigInt(operands[index]) << shift;
    shift += BigInt(bits);
  }
  const bytes = Buffer.alloc(format.size);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number(word & BYTE_MASK);
    word >>= BYTE_BITS;
  }
  return bytes;
}

function describeBytes(bytes) {
  return Array.from(bytes, (byte) =>
    `0x${byte.toString(16).padStart(2, "0").toUpperCase()}`).join(", ");
}

module.exports = { encodeInstruction, describeBytes };
