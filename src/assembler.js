"use strict";

const fs = require("node:fs");
const { FORMATS, isUnsigned } = require("./isa");
const { encodeInstruction, describeBytes } = require("./binary");

function translateInstruction(instruction, index) {
  const label = `Instruction ${index + 1}`;
  if (!instruction || typeof instruction !== "object"
      || !Object.hasOwn(FORMATS, instruction.op)) {
    throw new Error(`${label}: unknown or missing op`);
  }
  const format = FORMATS[instruction.op];
  if (Object.keys(instruction).length !== format.operands.length + 1) {
    throw new Error(`${label}: unexpected number of fields`);
  }
  const operands = format.operands.map(([name, bits]) => {
    const value = instruction[name];
    const max = 2 ** bits - 1;
    if (!isUnsigned(value, max)) {
      throw new Error(`${label}: ${name} must be an integer in 0..${max}`);
    }
    return value;
  });
  return { format, operands };
}

function translate(source) {
  if (!Array.isArray(source?.program)) {
    throw new Error("Source must contain a program array");
  }
  return source.program.map(translateInstruction);
}

function describeFields({ format, operands }) {
  return [format.opcode, ...operands]
    .map((value, index) => `${"ABCD"[index]}=${value}`).join(", ");
}

function main(args) {
  const MAX_ARGUMENT_COUNT = 3;
  const [sourcePath, outputPath, flag] = args;
  const flags = ["--test", "--fields"];
  if (!sourcePath || !outputPath || args.length > MAX_ARGUMENT_COUNT
      || (flag !== undefined && !flags.includes(flag))) {
    throw new Error(
      "Usage: node src/assembler.js SOURCE OUTPUT [--test|--fields]",
    );
  }
  const program = translate(JSON.parse(fs.readFileSync(sourcePath, "utf8")));
  if (flag === "--fields") {
    program.forEach((instruction) => console.log(describeFields(instruction)));
    return;
  }
  const encoded = program.map(encodeInstruction);
  fs.writeFileSync(outputPath, Buffer.concat(encoded));
  console.log(`Instructions: ${program.length}`);
  if (flag === "--test") {
    encoded.forEach((bytes) => console.log(describeBytes(bytes)));
  }
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { translate, describeFields };
