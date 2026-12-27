/** i18n 字典与 t()/单位换算的回归测试(SPEC §1.2 + §3)。
 *
 *  1) zh / en key 集合完全相等 —— 缺 key 是 EN 覆盖缺口, 多 key 是永不命中的死文案;
 *  2) en 字典的**值**不含中日韩字符(注释不进字典, 天然豁免);
 *  3) t() 未命中回落 zh 原文, 再回落 key 本身 —— 中文零回归的机制保证;
 *  4) fmtUnit/unit: en 把 亿→B(/1e9)、万→K(/1e4), zh 输出与迁移前逐字节一致。
 *
 *  node 环境无 window/document, navigator.language 为 zh-CN → detectLang() 得 zh,
 *  故用例从 zh 起步, 需要 en 时显式 setLang("en")(storage 与 applyDocument 都静默 no-op)。 */
import { describe, expect, it } from "vitest";
import { en } from "./en";
import { getLang, numberLocale, setLang, t } from "./index";
import { zh } from "./zh";
import { fmtUnit, fmtWan, fmtYi, fmtYuan, unit } from "@/lib/format";

/** 字典是扁平 string 表; 显式按 string 索引访问, 避开字面量 key 类型的索引限制 */
const ZH = zh as Record<string, string>;
const EN = en as Record<string, string>;
const KEYS = Object.keys(ZH);

const onlyIn = (a: Record<string, string>, b: Record<string, string>) =>
  Object.keys(a).filter((k) => !(k in b));

/** 汉字 + 假名 + 扩展 A 区 + CJK 标点/全角区。一律写 \u 转义:
 *  区间的下界是全角空格 U+3000, 写成字面量时极易被误替换成半角空格 —— 那样区间退化成
 *  U+0020–U+303F, 拉丁字母表会被整体判成 CJK, purity 断言反而恒真; 字面量也过不了 no-irregular-whitespace。
 *  破折号 "——"(U+2014)不在任一区间, 因此 en 字典里 `by Gavin's OPC ——` 不算脏值。 */
const CJK = /[\u3000-\u303F\u3400-\u4DBF\u4E00-\u9FFF\uFF00-\uFFEF]/;

/** 占位符集合: 两语种的 {name} 必须一一对应, 否则 en 侧漏写会渲染出字面量 "{n}" */
const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

describe("locale dictionaries", () => {
  it("zh 与 en 的 key 集合完全相等", () => {
    expect(onlyIn(ZH, EN)).toEqual([]);
    expect(onlyIn(EN, ZH)).toEqual([]);
    // 字典非空, 否则上面两条断言会平凡成立
    expect(KEYS.length).toBeGreaterThan(200);
  });

  it("每个 zh key 在 en 里都有非空文案", () => {
    expect(KEYS.filter((k) => typeof EN[k] !== "string" || EN[k].trim() === "")).toEqual([]);
  });

  it("en 字典的值不含中日韩字符", () => {
    expect(Object.keys(EN).filter((k) => CJK.test(EN[k]))).toEqual([]);
  });

  it("两语种的占位符一一对应", () => {
    expect(
      KEYS.filter((k) => holes(ZH[k]) !== holes(EN[k] ?? "")).map(
        (k) => `${k}: zh{${holes(ZH[k])}} en{${holes(EN[k] ?? "")}}`,
      ),
    ).toEqual([]);
  });
});

describe("t() 与语言切换", () => {
  it("默认 zh, 两语种分别命中各自字典原文", () => {
    expect(getLang()).toBe("zh");
    expect(t("nav.market")).toBe(ZH["nav.market"]);
    setLang("en");
    expect(t("nav.market")).toBe(EN["nav.market"]);
    setLang("zh");
    expect(t("nav.market")).toBe(ZH["nav.market"]);
  });

  it("en 缺 key 时回落 zh 字典原文(而不是 key 本身)", () => {
    const key = "nav.market";
    const saved = EN[key];
    delete EN[key];
    try {
      setLang("en");
      expect(t(key)).toBe(ZH[key]);
      expect(t(key)).not.toBe(key);
    } finally {
      EN[key] = saved;
      setLang("zh");
    }
  });

  it("两语种都缺 key 时回落 key 本身", () => {
    expect(t("no.such.key.at.all")).toBe("no.such.key.at.all");
  });

  it("填充占位符, 未提供的占位符原样保留", () => {
    const key = KEYS.find((k) => holes(ZH[k]) && holes(EN[k]));
    expect(key).toBeTruthy();
    const name = holes(ZH[key!]).split(",")[0];
    expect(t(key!, { [name]: "MARD" })).toContain("MARD");
    expect(t(key!, {})).toContain(`{${name}}`);
  });
});

describe("数字单位走 i18n", () => {
  it("zh 输出与迁移前逐字节一致(改造前的字面量实现为准)", () => {
    expect(unit(2699, "亿")).toBe("2699亿");
    expect(fmtUnit(2699, 0, "亿", true)).toBe("2,699亿"); // fmtYi 主列
    expect(fmtUnit(2699.44, 2, "亿")).toBe("2699.44亿");
    expect(fmtYi(269900000000)).toBe("2,699亿");
    expect(fmtYuan(350000000)).toBe("3.50亿");
    expect(fmtYuan(35000)).toBe("4万");
    expect(fmtWan(123456)).toBe("12亿");
    expect(fmtYi(0)).toBe("—");
    expect(fmtYuan(0)).toBe("0");
  });

  it("en 换算 亿→B(/1e9)、万→K(/1e4), 且舍入粒度不劣于 zh", () => {
    setLang("en");
    // 2,699亿 → 269.9B 而非 270B: digitsDelta 补一位小数保住绝对舍入粒度
    expect(unit(2699, "亿")).toBe("269.9B");
    expect(fmtUnit(2699, 0, "亿", true)).toBe("269.9B");
    expect(fmtYi(269900000000)).toBe("269.9B");
    expect(fmtYuan(350000000)).toBe("0.350B"); // zh "3.50亿"(2 位) → en 3 位, 绝对粒度相同
    expect(unit(10, "亿")).toBe("1B"); // 换算后的尾随 0 被剥掉, 不输出 "1.0B"
    expect(unit(1.5, "万")).toBe("15K");
    expect(fmtYuan(35000)).toBe("35K");
    // 无后缀 / 字典外后缀: 不换算, 仍走 toFixed(grouped=false 时不做千分位)
    expect(unit(1234.5)).toBe("1235");
    expect(fmtUnit(1234.5, 1)).toBe("1234.5");
    // 字典外的后缀: en 不换算, 原样拼后缀(unit 固定 0 位小数)
    expect(unit(1234.5, "tn")).toBe("1235tn");
    expect(numberLocale()).toBe("en-US"); // 千分位 locale 随语言切换
    setLang("zh");
  });

  it("切回 zh 后单位与文案复位", () => {
    setLang("en");
    setLang("zh");
    expect(getLang()).toBe("zh");
    expect(unit(2699, "亿")).toBe("2699亿");
    expect(fmtYuan(350000000)).toBe("3.50亿");
    expect(t("nav.market")).toBe(ZH["nav.market"]);
  });
});
