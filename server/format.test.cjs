// format.cjs numeric helpers — node:test (server CJS, not vitest)
// Run: node --test server/format.test.cjs
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { num, changeOf, pctOf } = require("./lib/format.cjs");

test("num: non-numeric upstream fields become null", () => {
  for (const bad of ["-", "", "abc", undefined, null, "NaN", "Infinity"]) {
    assert.equal(num(bad), null, `num(${JSON.stringify(bad)})`);
  }
});

test("num: finite numbers pass through", () => {
  assert.equal(num("12.5"), 12.5);
  assert.equal(num(-3), -3);
  assert.equal(num("0"), 0);
  assert.equal(num("1.5%"), 1.5);
});

test("changeOf: returns null when either side is missing or non-finite", () => {
  assert.equal(changeOf(null, 10), null);
  assert.equal(changeOf(10, null), null);
  assert.equal(changeOf(NaN, 10), null);
  assert.equal(changeOf(10, NaN), null);
  assert.equal(changeOf(10.5, 10), 0.5);
});

test("pctOf: returns null when inputs are invalid or prev is zero", () => {
  assert.equal(pctOf(null, 10), null);
  assert.equal(pctOf(10, null), null);
  assert.equal(pctOf(10, 0), null);
  assert.equal(pctOf(NaN, 10), null);
  assert.equal(pctOf(11, 10), 10);
});

test("JSON.stringify carries nulls, never NaN", () => {
  const body = JSON.stringify({
    price: num("-"),
    change: changeOf(num("-"), 10),
    pct: pctOf(num("-"), 10),
  });
  assert.equal(body, '{"price":null,"change":null,"pct":null}');
});
