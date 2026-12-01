"use strict";

const { FORMATS, OPCODE_BITS } = require("./isa");
const BYTE_BITS = 8n;
const BYTE_MASK = 0xffn;
const OPCODE_MASK = 2 ** OPCODE_BITS - 1;
const BYTE_MAX = Number(BYTE_MASK);
const BY_OPCODE = new Map(
  Object.values(FORMATS).map((format) => [format.opcode, format]),
);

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

function decodeInstruction(memory, position, end) {
  const opcode = memory[position] & OPCODE_MASK;
  const format = BY_OPCODE.get(opcode);
  if (!format) {
    throw new Error(`Unknown opcode ${opcode} at address ${position}`);
  }
  if (position + format.size > end) {
    throw new Error(`Truncated instruction at address ${position}`);
  }
  let word = 0n;
  for (let index = format.size - 1; index >= 0; index -= 1) {
    const byte = memory[position + index];
    if (byte > BYTE_MAX) {
      throw new Error(`Invalid code byte at address ${position + index}`);
    }
    word = (word << BYTE_BITS) | BigInt(byte);
  }
  let payload = word >> BigInt(OPCODE_BITS);
  const operands = format.operands.map(([, bits]) => {
    const width = BigInt(bits);
    const value = Number(payload & ((1n << width) - 1n));
    payload >>= width;
    return value;
  });
  return { format, operands };
}

module.exports = { encodeInstruction, describeBytes, decodeInstruction };
