/** 格式化与涨跌配色(中国市场: 涨红 / 跌绿) */

import { getLang, numberLocale, t } from "@/i18n";
import { UP, DOWN, FLAT } from "./colors";

/** 等宽数字样式片段, 各面板统一使用 */
export const TNUM = { fontVariantNumeric: "tabular-nums" } as const;

// 解析数值: 非法输入静默返回 0(与后端 num 同语义)
export const num = (v: unknown) => {
  const n = parseFloat(String(v));
  return Number.isFinite(n) ? n : 0;
};

export const fmtPct = (v: number, digits = 2) => `${v > 0 ? "+" : ""}${v.toFixed(digits)}%`;

/** 换手率: 0/缺失返回 undefined(隐藏该列), 否则 "12.3%" */
export const fmtTurnover = (t?: number): string | undefined => (t != null && t > 0 ? `${t.toFixed(1)}%` : undefined);

export const clsChg = (v: number) =>
  v > 0 ? "text-change-up" : v < 0 ? "text-change-down" : "text-change-flat";

export const bgChg = (v: number) =>
  v > 0
    ? "bg-change-up-bg/15 text-change-up-soft"
    : v < 0
      ? "bg-change-down-bg/15 text-change-down-soft"
      : "bg-change-flat-bg/15 text-change-flat-soft";

/** 兼容旧命名的 SVG/CSS 颜色入口；实际颜色由语义 token 提供。 */
export const hexChg = (v: number) => (v > 0 ? UP : v < 0 ? DOWN : FLAT);

/** 中文数量级单位 → en 缩写与换算参数。传入的 n **已按中文单位除过**(如 元/1e8 配 "亿"),
 *  所以 en 侧再换算一次: 亿(1e8)→B 除 10, 万(1e4)→K 乘 10;
 *  digitsDelta 同步补/减一位小数, 保证 en 的绝对舍入粒度与 zh 完全相同
 *  (2,699亿 → 269.9B 而非 270B; 1亿 → 0.1B 而非 0B)。 */
const EN_UNITS: Record<string, { suffix: string; div: number; digitsDelta: number }> = {
  亿: { suffix: "B", div: 10, digitsDelta: 1 },
  万: { suffix: "K", div: 0.1, digitsDelta: -1 },
};

/** 数字 + 中文数量级单位的唯一出口:
 *  zh  → `${n.toFixed(digits)}${suffix}`(grouped 时走千分位), 与改造前逐字节一致;
 *  en  → 按同位值换 B/K(未知单位原样保留后缀), 并去掉换算后多余的尾随 0。 */
export function fmtUnit(n: number, digits: number, suffix = "", grouped = false): string {
  const en = getLang() === "en" ? EN_UNITS[suffix] : undefined;
  if (!en) {
    const body = grouped
      ? n.toLocaleString(numberLocale(), { maximumFractionDigits: digits })
      : n.toFixed(digits);
    return `${body}${suffix}`;
  }
  const v = n / en.div;
  const d = Math.min(6, Math.max(0, digits + en.digitsDelta));
  const body = grouped ? v.toLocaleString(numberLocale(), { maximumFractionDigits: d }) : v.toFixed(d);
  return `${body.replace(/\.0+$/, "")}${en.suffix}`;
}

/** 中文数量级单位换算(0 位小数, 与各榜单刻度一致), suffix 传中文 "亿" / "万" */
export const unit = (n: number, suffix = "") => fmtUnit(n, 0, suffix);

/** 万元 -> 亿/万 */
export const fmtWan = (wan: number) => {
  if (!wan) return "—";
  const yi = wan / 10000;
  if (Math.abs(yi) >= 1) return unit(yi, "亿");
  return unit(wan, "万");
};

/** 元 -> 亿/万 */
export const fmtYuan = (y: number) => {
  const abs = Math.abs(y);
  if (abs >= 1e8) return fmtUnit(y / 1e8, 2, "亿");
  if (abs >= 1e4) return unit(y / 1e4, "万");
  return y.toFixed(0);
};

/** 元 -> 千分位亿(财报榜单主列): 269900000000 → "2,699亿"; 不足亿 → 万 */
export const fmtYi = (y: number) => {
  if (!Number.isFinite(y) || y === 0) return "—";
  const abs = Math.abs(y);
  if (abs >= 1e8) return fmtUnit(y / 1e8, 0, "亿", true);
  if (abs >= 1e4) return unit(y / 1e4, "万");
  return y.toFixed(0);
};

export const fmtPrice = (v: number) => {
  if (!Number.isFinite(v) || v === 0) return "—";
  if (v >= 10000) return v.toLocaleString(numberLocale(), { maximumFractionDigits: 1 });
  if (v >= 1000) return v.toLocaleString(numberLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (v >= 100) return v.toFixed(2);
  if (v >= 10) return v.toFixed(2);
  return v.toFixed(3);
};

/** 2026-07-17 08:09:40 -> 08:09 */
export const fmtTime = (t: string) => {
  const m = t.match(/(\d{2}):(\d{2})/);
  return m ? `${m[1]}:${m[2]}` : t;
};

/** 毫秒时间戳 -> "刚刚" / "3分钟前" / "2小时前" / "1天前"; 比 now 略新(时钟误差)也算刚刚 */
export const relTime = (ts: number, now: number) => {
  const min = Math.floor((now - ts) / 60000);
  if (min < 1) return t("news.time.now");
  if (min < 60) return t("news.time.min", { n: min });
  if (min < 1440) return t("news.time.hour", { n: Math.floor(min / 60) });
  return t("news.time.day", { n: Math.floor(min / 1440) });
};
