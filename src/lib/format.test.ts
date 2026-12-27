import { describe, expect, it } from "vitest";
import { DOWN, FLAT, UP } from "./colors";
import {
  TNUM,
  bgChg,
  clsChg,
  fmtPct,
  fmtPrice,
  fmtTime,
  fmtTurnover,
  fmtWan,
  fmtYi,
  fmtYuan,
  hexChg,
  num,
} from "./format";

describe("num 数值解析", () => {
  it("解析数字与数字字符串", () => {
    expect(num(3.5)).toBe(3.5);
    expect(num("12.5")).toBe(12.5);
    expect(num("-3")).toBe(-3);
    expect(num("12px")).toBe(12);
  });

  it("非法、缺失与非有限输入归零", () => {
    for (const value of [undefined, null, "", "abc", "Infinity", NaN, Infinity, -Infinity, {}, true]) {
      expect(num(value)).toBe(0);
    }
  });
});

describe("fmtPct 涨跌幅", () => {
  it("正数带 + 号，负数与零不带", () => {
    expect(fmtPct(1.234)).toBe("+1.23%");
    expect(fmtPct(-0.5)).toBe("-0.50%");
    expect(fmtPct(0)).toBe("0.00%");
  });

  it("支持小数位参数并处理舍入边界", () => {
    expect(fmtPct(1.25, 1)).toBe("+1.3%");
    expect(fmtPct(2.345)).toBe("+2.35%");
    expect(fmtPct(9.999)).toBe("+10.00%");
    expect(fmtPct(-9.999)).toBe("-10.00%");
    expect(fmtPct(0, 0)).toBe("0%");
  });
});

describe("fmtTurnover 换手率", () => {
  it("零、负数与缺失返回 undefined 以隐藏该列", () => {
    expect(fmtTurnover()).toBeUndefined();
    expect(fmtTurnover(0)).toBeUndefined();
    expect(fmtTurnover(-1.5)).toBeUndefined();
  });

  it("正数保留一位小数并带百分号", () => {
    expect(fmtTurnover(12.34)).toBe("12.3%");
    expect(fmtTurnover(5)).toBe("5.0%");
    expect(fmtTurnover(0.04)).toBe("0.0%");
  });
});

describe("涨跌语义样式", () => {
  it("clsChg 区分涨、跌、平", () => {
    expect(clsChg(0.01)).toBe("text-change-up");
    expect(clsChg(-0.01)).toBe("text-change-down");
    expect(clsChg(0)).toBe("text-change-flat");
  });

  it("bgChg 区分涨、跌、平", () => {
    expect(bgChg(1)).toBe("bg-change-up-bg/15 text-change-up-soft");
    expect(bgChg(-1)).toBe("bg-change-down-bg/15 text-change-down-soft");
    expect(bgChg(0)).toBe("bg-change-flat-bg/15 text-change-flat-soft");
  });

  it("hexChg 返回色板 token", () => {
    expect(hexChg(1)).toBe(UP);
    expect(hexChg(-1)).toBe(DOWN);
    expect(hexChg(0)).toBe(FLAT);
  });

  it("TNUM 为等宽数字样式", () => {
    expect(TNUM).toEqual({ fontVariantNumeric: "tabular-nums" });
  });
});

describe("fmtWan 万元格式化", () => {
  it("零与 NaN 返回占位符", () => {
    expect(fmtWan(0)).toBe("—");
    expect(fmtWan(NaN)).toBe("—");
  });

  it("不足一亿按万显示，一亿及以上按亿显示", () => {
    expect(fmtWan(500)).toBe("500万");
    expect(fmtWan(9999)).toBe("9999万");
    expect(fmtWan(10000)).toBe("1亿");
    expect(fmtWan(15000)).toBe("2亿");
    expect(fmtWan(12345678)).toBe("1235亿");
  });

  it("负数保留符号", () => {
    expect(fmtWan(-5000)).toBe("-5000万");
  });
});

describe("fmtYuan 元格式化", () => {
  it("按亿、万、元分档", () => {
    expect(fmtYuan(0)).toBe("0");
    expect(fmtYuan(999)).toBe("999");
    expect(fmtYuan(1234.6)).toBe("1235");
    expect(fmtYuan(9999)).toBe("9999");
    expect(fmtYuan(10000)).toBe("1万");
    expect(fmtYuan(123456)).toBe("12万");
    expect(fmtYuan(1e8 - 1)).toBe("10000万");
    expect(fmtYuan(1e8)).toBe("1.00亿");
    expect(fmtYuan(123456789)).toBe("1.23亿");
  });

  it("负数按绝对值分档", () => {
    expect(fmtYuan(-1234)).toBe("-1234");
    expect(fmtYuan(-25000)).toBe("-3万");
    expect(fmtYuan(-1.23e8)).toBe("-1.23亿");
  });
});

describe("fmtYi 千分位亿格式化", () => {
  it("非有限值与零返回占位符", () => {
    expect(fmtYi(0)).toBe("—");
    expect(fmtYi(NaN)).toBe("—");
    expect(fmtYi(Infinity)).toBe("—");
    expect(fmtYi(-Infinity)).toBe("—");
  });

  it("亿级带千分位并取整", () => {
    expect(fmtYi(100000000)).toBe("1亿");
    expect(fmtYi(269900000000)).toBe("2,699亿");
    expect(fmtYi(123456789)).toBe("1亿");
    expect(fmtYi(-250000000)).toBe("-3亿");
  });

  it("万级与元级", () => {
    expect(fmtYi(12345)).toBe("1万");
    expect(fmtYi(9999)).toBe("9999");
    expect(fmtYi(1234.5)).toBe("1235");
    expect(fmtYi(-12345)).toBe("-1万");
  });
});

describe("fmtPrice 价格格式化", () => {
  it("非有限值与零返回占位符", () => {
    expect(fmtPrice(0)).toBe("—");
    expect(fmtPrice(NaN)).toBe("—");
    expect(fmtPrice(Infinity)).toBe("—");
  });

  it("按价位分档保留精度", () => {
    expect(fmtPrice(1.23456)).toBe("1.235");
    expect(fmtPrice(9.9999)).toBe("10.000");
    expect(fmtPrice(10)).toBe("10.00");
    expect(fmtPrice(123.456)).toBe("123.46");
    expect(fmtPrice(999.9)).toBe("999.90");
    expect(fmtPrice(1000)).toBe("1,000.00");
    expect(fmtPrice(1234.5)).toBe("1,234.50");
    expect(fmtPrice(9999.99)).toBe("9,999.99");
    expect(fmtPrice(10000)).toBe("10,000");
    expect(fmtPrice(12345.67)).toBe("12,345.7");
    expect(fmtPrice(1000000.55)).toBe("1,000,000.6");
  });

  it("负数价格走低价档", () => {
    expect(fmtPrice(-1.5)).toBe("-1.500");
  });
});

describe("fmtTime 时间提取", () => {
  it("从日期时间中取 HH:MM", () => {
    expect(fmtTime("2026-07-17 08:09:40")).toBe("08:09");
    expect(fmtTime("2026-07-17T23:59:59+08:00")).toBe("23:59");
    expect(fmtTime("08:09")).toBe("08:09");
  });

  it("不匹配时原样返回", () => {
    expect(fmtTime("")).toBe("");
    expect(fmtTime("nonsense")).toBe("nonsense");
    expect(fmtTime("9:05")).toBe("9:05");
  });
});
