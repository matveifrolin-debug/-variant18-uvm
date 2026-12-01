"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { translate, describeFields } = require("../src/assembler");
const source = require("./specification.json");

test("variant 18 specification fields", () => {
  assert.deepEqual(translate(source).map(describeFields), [
    "A=19, B=896, C=38",
    "A=8, B=395, C=815, D=152",
    "A=4, B=791, C=477, D=873",
    "A=61, B=583, C=363",
  ]);
});
