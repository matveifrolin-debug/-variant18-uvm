"use strict";

const fs = require("node:fs");
const { decodeInstruction } = require("./binary");
const {
  MEMORY_SIZE, MAX_VALUE, LOAD, READ, WRITE, SQRT, isUnsigned,
} = require("./isa");

function checkAddress(address) {
  if (!isUnsigned(address, MEMORY_SIZE - 1)) {
    throw new Error(`Memory address out of range: ${address}`);
  }
  return address;
}

function initializeMemory(program, input) {
  if (program.length > MEMORY_SIZE) {
    throw new Error("Binary program does not fit in memory");
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Input memory must be a JSON object of addresses");
  }
  const memory = new Uint32Array(MEMORY_SIZE);
  memory.set(program);
  for (const [key, value] of Object.entries(input)) {
    if (!/^(0|[1-9][0-9]*)$/.test(key)) {
      throw new Error(`Invalid input address: ${key}`);
    }
    const address = checkAddress(Number(key));
    if (address < program.length) {
      throw new Error(`Input address overlaps machine code: ${address}`);
    }
    if (!isUnsigned(value, MAX_VALUE)) {
      throw new Error(`Input value at ${address} must be in 0..${MAX_VALUE}`);
    }
    memory[address] = value;
  }
  return memory;
}

function executeInstruction(memory, { format, operands: [b, c, d] }) {
  switch (format.opcode) {
    case LOAD:
      memory[b] = c;
      break;
    case READ:
      memory[d] = memory[checkAddress(memory[c] + b)];
      break;
    case WRITE:
      memory[checkAddress(memory[d] + c)] = memory[b];
      break;
    case SQRT:
      throw new Error("Executing sqrt requires stage 4");
  }
}

function execute(program, input = {}) {
  const memory = initializeMemory(program, input);
  for (let position = 0; position < program.length;) {
    const instruction = decodeInstruction(memory, position, program.length);
    executeInstruction(memory, instruction);
    position += instruction.format.size;
  }
  return memory;
}

function dumpMemory(memory, start, end) {
  const dump = {};
  for (let address = start; address <= end; address += 1) {
    dump[address] = memory[address];
  }
  return dump;
}

function parseAddress(text) {
  if (!/^[0-9]+$/.test(text)) {
    throw new Error(`Expected decimal memory address, received: ${text}`);
  }
  return checkAddress(Number(text));
}

function main(args) {
  const REQUIRED_ARGUMENT_COUNT = 4;
  const ARGUMENT_COUNT_WITH_INPUT = 6;
  const [binary, output, first, last, flag, inputPath] = args;
  const usage = "node src/interpreter.js BIN DUMP START END [--input FILE]";
  if ((args.length !== REQUIRED_ARGUMENT_COUNT
      && args.length !== ARGUMENT_COUNT_WITH_INPUT)
      || (args.length === ARGUMENT_COUNT_WITH_INPUT
          && (flag !== "--input" || !inputPath))) {
    throw new Error(`Usage: ${usage}`);
  }
  const start = parseAddress(first);
  const end = parseAddress(last);
  if (start > end) {
    throw new Error("START must be less than or equal to END");
  }
  const input = inputPath ? JSON.parse(fs.readFileSync(inputPath, "utf8")) : {};
  const memory = execute(fs.readFileSync(binary), input);
  const dump = dumpMemory(memory, start, end);
  fs.writeFileSync(output, `${JSON.stringify(dump, null, 2)}\n`);
  console.log(`Memory ${start}..${end} saved to ${output}`);
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { execute, dumpMemory };
