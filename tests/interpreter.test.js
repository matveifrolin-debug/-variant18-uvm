"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const test = require("node:test");
const { translate } = require("../src/assembler");
const { encodeInstruction } = require("../src/binary");
const { execute } = require("../src/interpreter");

const root = path.join(__dirname, "..");

test("the CLI copies each external data file without reassembly", (context) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "variant18-"));
  context.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const binary = path.join(temp, "program.bin");
  const dump = path.join(temp, "dump.json");
  const input = path.join(temp, "input.json");
  const run = (...args) => execFileSync(process.execPath, args, { cwd: root });
  run("src/assembler.js", "tests/copy.json", binary);

  for (const [values, expected] of [
    [{ 100: 12, 101: 34, 102: 56 }, { 110: 12, 111: 34, 112: 56 }],
    [{ 100: 0, 101: 999, 102: 65536 }, { 110: 0, 111: 999, 112: 65536 }],
  ]) {
    fs.writeFileSync(input, JSON.stringify(values));
    run("src/interpreter.js", binary, dump, "110", "112", "--input", input);
    assert.deepEqual(JSON.parse(fs.readFileSync(dump, "utf8")), expected);
  }
});

test("a data read can access a byte of the machine code", () => {
  const program = translate({ program: [
    { op: "load", address: 50, value: 0 },
    { op: "read", offset: 0, base: 50, dest: 51 },
  ] });
  const bytes = Buffer.concat(program.map(encodeInstruction));
  const memory = execute(bytes);
  assert.equal(memory[51], bytes[0]);
});
