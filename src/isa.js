"use strict";

const OPCODE_BITS = 6;
const ADDRESS_BITS = 13;
const CONSTANT_BITS = 24;
const MEMORY_SIZE = 2 ** ADDRESS_BITS;
const MAX_VALUE = 2 ** CONSTANT_BITS - 1;
const LOAD = 19;
const READ = 8;
const WRITE = 4;
const SQRT = 61;

const FORMATS = {
  load: {
    opcode: LOAD, size: 6,
    operands: [["address", ADDRESS_BITS], ["value", CONSTANT_BITS]],
  },
  read: {
    opcode: READ, size: 6,
    operands: [["offset", ADDRESS_BITS], ["base", ADDRESS_BITS],
      ["dest", ADDRESS_BITS]],
  },
  write: {
    opcode: WRITE, size: 6,
    operands: [["src", ADDRESS_BITS], ["offset", ADDRESS_BITS],
      ["base", ADDRESS_BITS]],
  },
  sqrt: {
    opcode: SQRT, size: 4,
    operands: [["pointer", ADDRESS_BITS], ["dest", ADDRESS_BITS]],
  },
};

function isUnsigned(value, max) {
  return Number.isInteger(value) && value >= 0 && value <= max;
}

module.exports = {
  OPCODE_BITS, MEMORY_SIZE, MAX_VALUE, LOAD, READ, WRITE, SQRT,
  FORMATS, isUnsigned,
};
