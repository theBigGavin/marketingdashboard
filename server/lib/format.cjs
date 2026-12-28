// 数值/格式化工具 — 零依赖, 供 index.cjs 及上游适配器复用
"use strict";

// 解析数值: 缺失或非法输入返回 null(不把 NaN/伪造的 0 带进 JSON)
const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
};

// 涨跌额: (price - prev), 保留 4 位小数; 任一输入非有限值返回 null
const changeOf = (price, prev) =>
  Number.isFinite(price) && Number.isFinite(prev) ? +(price - prev).toFixed(4) : null;

// 涨跌幅: (price-prev)/prev*100, 保留 3 位小数; 输入无效或 prev 为 0 返回 null
const pctOf = (price, prev) =>
  Number.isFinite(price) && Number.isFinite(prev) && prev !== 0
    ? +(((price - prev) / prev) * 100).toFixed(3)
    : null;

// Date → "HHMM" 字符串
const fmtHHMM = (d) => `${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}`;

// 统一的市场前缀映射(镜像前端 src/lib/code.ts toMarketCode): 6→sh, 0/3→sz, 4/8/9→bj
const toMarketCode6 = (code6) => {
  if (/^6/.test(code6)) return `sh${code6}`;
  if (/^[03]/.test(code6)) return `sz${code6}`;
  if (/^[489]/.test(code6)) return `bj${code6}`;
  return code6;
};

module.exports = { num, changeOf, pctOf, fmtHHMM, toMarketCode6 };
