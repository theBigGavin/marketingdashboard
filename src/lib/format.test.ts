import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getLang, setLang } from "@/i18n";
import { relTime } from "./format";

const NOW = Date.parse("2026-12-27T12:00:00+08:00");
const SEC = 1000;
const MIN = 60 * SEC;
const HOUR = 60 * MIN;

describe("relTime", () => {
  const initial = getLang();
  beforeEach(() => setLang("zh"));
  afterEach(() => setLang(initial));

  it.each([
    [0, "刚刚"],
    [59 * SEC, "刚刚"],
    [MIN, "1分钟前"],
    [59 * MIN + 59 * SEC, "59分钟前"],
    [HOUR, "1小时前"],
    [24 * HOUR - SEC, "23小时前"],
    [24 * HOUR, "1天前"],
    [49 * HOUR, "2天前"],
  ])("%i 毫秒前 → %s", (ago, text) => {
    expect(relTime(NOW - ago, NOW)).toBe(text);
  });

  it("时间戳比 now 略新时显示刚刚", () => {
    expect(relTime(NOW + 20 * SEC, NOW)).toBe("刚刚");
  });

  it.each([
    [0, "just now"],
    [3 * MIN, "3 min ago"],
    [2 * HOUR, "2 h ago"],
    [24 * HOUR, "1 d ago"],
  ])("英文界面: %i 毫秒前 → %s", (ago, text) => {
    setLang("en");
    expect(relTime(NOW - ago, NOW)).toBe(text);
  });
});
