// /api/leads POST 按 IP 限流: 滑动窗口每小时最多 10 次，拒绝时给出 Retry-After 秒数
"use strict";

const LEADS_WINDOW_MS = 60 * 60 * 1000;
const LEADS_MAX = 10;

function createLeadsLimiter({ windowMs = LEADS_WINDOW_MS, max = LEADS_MAX, now = Date.now } = {}) {
  const hits = new Map(); // ip -> 窗口内请求时间戳

  function sweep(cutoff) {
    for (const [ip, ts] of hits) {
      const live = ts.filter((t) => t > cutoff);
      if (live.length) hits.set(ip, live);
      else hits.delete(ip);
    }
  }

  function check(ip) {
    const t = now();
    const cutoff = t - windowMs;
    const list = (hits.get(ip) || []).filter((ts) => ts > cutoff);
    if (list.length >= max) {
      hits.set(ip, list);
      return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((list[0] + windowMs - t) / 1000)) };
    }
    list.push(t);
    hits.set(ip, list);
    if (hits.size > 1000) sweep(cutoff);
    return { allowed: true, retryAfterSec: 0 };
  }

  return { check };
}

module.exports = { createLeadsLimiter, LEADS_WINDOW_MS, LEADS_MAX };