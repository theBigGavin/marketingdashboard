// 快讯时间戳单测 — node:test
// 运行: node --test server/sina-news.test.cjs
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const createSina = require("./sources/sina.cjs");

const TS = Date.parse("2026-12-27T04:00:00Z");
const down = async () => { throw new Error("down"); };
const sinaFeed = (list) => async () => ({ result: { data: { feed: { list } } } });

test("新浪: 时间串按北京时间换算成 ts, 与服务器时区无关", async () => {
  const { handleNews } = createSina({
    fetchSinaJson: sinaFeed([{ id: 1, rich_text: "【标题】正文", create_time: "2026-12-27 12:00:00" }]),
  });
  const [item] = await handleNews("1", "1");
  assert.deepEqual(item, { id: 1, title: "标题", content: "正文", time: "2026-12-27 12:00:00", ts: TS });
});

test("新浪: 时间缺失或无法解析时 ts 为 null", async () => {
  const { handleNews } = createSina({
    fetchSinaJson: sinaFeed([{ id: 1, rich_text: "a" }, { id: 2, rich_text: "b", create_time: "-" }]),
  });
  assert.deepEqual((await handleNews("1", "2")).map((n) => n.ts), [null, null]);
});

test("华尔街见闻兜底: display_time(秒)换算成 ts, 缺失为 null", async () => {
  const items = [{ id: 1, content_text: "a", display_time: TS / 1000 }, { id: 2, content_text: "b" }];
  const { handleNews } = createSina({
    fetchSinaJson: down,
    fetchText: async () => JSON.stringify({ data: { items } }),
  });
  assert.deepEqual((await handleNews("1", "2")).map((n) => n.ts), [TS, null]);
});
