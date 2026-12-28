// /api/leads POST 按 IP 限流单测 — node:test(server CJS 不经过 vitest)
// 运行: node --test server/leads-limit.test.cjs
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createLeadsLimiter, LEADS_WINDOW_MS, LEADS_MAX } = require("./lib/leads-limit.cjs");

test("同一 IP 每小时允许 10 次 POST, 第 11 次拒绝并给出 Retry-After 秒数", () => {
  const now = 1_000_000;
  const limiter = createLeadsLimiter({ now: () => now });
  for (let i = 0; i < LEADS_MAX; i++) {
    assert.equal(limiter.check("203.0.113.7").allowed, true);
  }
  const rejected = limiter.check("203.0.113.7");
  assert.equal(rejected.allowed, false);
  assert.equal(rejected.retryAfterSec, Math.ceil(LEADS_WINDOW_MS / 1000));
});

test("限流按 IP 隔离, 滑动窗口过期后恢复", () => {
  let now = 1_000_000;
  const limiter = createLeadsLimiter({ now: () => now });
  for (let i = 0; i < LEADS_MAX; i++) limiter.check("203.0.113.7");

  assert.equal(limiter.check("203.0.113.8").allowed, true);
  now += 30 * 60 * 1000;
  const blocked = limiter.check("203.0.113.7");
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSec, 30 * 60);
  now += 30 * 60 * 1000;
  assert.equal(limiter.check("203.0.113.7").allowed, true);
});