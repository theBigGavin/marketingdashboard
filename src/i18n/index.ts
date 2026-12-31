/** 自建轻量 i18n(无第三方依赖) — 响应式 t() + 语言检测 + localStorage 持久化
 *
 *  语言优先级: URL `?lang=en|zh` > localStorage `mrd_lang` > 浏览器语言(navigator.language
 *  以 zh 开头 → zh) > 兜底 zh(默认 zh, 保证零回归)。
 *  渲染处一律 `const { t } = useI18n()`(组件内)或 `t(...)`(模块内, 如 format/taxonomy),
 *  切换语言时订阅者整体重渲染; `<html lang>` 与 index.html 静态文案同步更新。
 *  后端 API 返回的数据(板块名/股票名/新闻标题)不翻译 —— 数据即事实。
 *  字典 key 规范、glossary 规则与新增面板指南见 docs/i18n.md。
 */

import { useCallback, useSyncExternalStore } from "react";
import { loadJson, saveJson } from "@/lib/storage";
import { zh } from "./zh";
import { en } from "./en";

export type Lang = "zh" | "en";

/** 字典类型以 zh 为准: en 用 `satisfies Dict` 声明, 缺 key/多 key 都在 tsc 层报错 */
export type Dict = typeof zh;
/** 占位符参数: t("header.ghTitle", { stars: 42 }) → "GitHub repository · 42 stars" */
export type Params = Record<string, string | number>;

/** 语言持久化 key: 存 JSON 字符串, 读写统一走 @/lib/storage 封装;
 *  index.html 的 lang-boot 脚本按同一 key 读取(裸 localStorage, 不引框架) */
export const LANG_KEY = "mrd_lang";

/** 值统一按 string 索引访问(字典本身保持字面量 key 类型供 parity 校验) */
const DICTS: Record<Lang, Record<string, string>> = { zh, en };

const isLang = (v: unknown): v is Lang => v === "zh" || v === "en";

/** 1) URL ?lang=en|zh (大小写不敏感, 其他值忽略) */
function fromUrl(): Lang | null {
  if (typeof window === "undefined") return null;
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (!q) return null;
    const v = q.toLowerCase();
    return v === "en" ? "en" : v === "zh" ? "zh" : null;
  } catch {
    return null;
  }
}

/** 2) localStorage mrd_lang */
function fromStorage(): Lang | null {
  const v = loadJson<unknown>(LANG_KEY, null);
  return isLang(v) ? v : null;
}

/** 3) 浏览器语言: zh* → zh, 其余 → en */
function fromNavigator(): Lang {
  if (typeof navigator === "undefined") return "zh";
  return `${navigator.language || ""}`.toLowerCase().startsWith("zh") ? "zh" : "en";
}

/** 当前应使用的语言(URL > localStorage > 浏览器 > zh) */
export function detectLang(): Lang {
  return fromUrl() ?? fromStorage() ?? fromNavigator();
}

let current: Lang = detectLang();
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
  };
}

export function getLang(): Lang {
  return current;
}

/** 占位符填充: t("board.count", { n: 3 }) + "{n} 个" → "3 个"; 未提供的占位符原样保留 */
function fill(text: string, params?: Params): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (_, k: string) => (k in params ? String(params[k]) : `{${k}}`));
}

/** 取当前语言文案; 未命中回落 zh 字典原文, 再回落 key 本身(中文零回归) */
export function t(key: string, params?: Params): string {
  return fill(DICTS[current][key] ?? DICTS.zh[key] ?? key, params);
}

/** 当前语言的千分位/数字 locale(en → en-US, 见 @/lib/format) */
export function numberLocale(): string {
  return current === "en" ? "en-US" : "zh-CN";
}

/** index.html 静态文案(title / meta / footer)与 <html lang> 的应用点:
 *  boot 脚本首屏先做一次(防闪烁), 此处为权威版(切换语言时 SPA 侧对齐) */
function applyDocument() {
  if (typeof document === "undefined") return;
  const dict = DICTS[current];
  document.documentElement.lang = current === "en" ? "en" : "zh-CN";
  const setMeta = (selector: string, attr: string, key: string) => {
    const el = document.querySelector(selector);
    const v = dict[key];
    if (el && v) el.setAttribute(attr, v);
  };
  const titleEl = document.querySelector("title");
  if (titleEl && dict["html.title"]) titleEl.textContent = dict["html.title"];
  setMeta('meta[name="description"]', "content", "html.description");
  setMeta('meta[name="apple-mobile-web-app-title"]', "content", "html.appleTitle");
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    const v = dict[el.dataset.i18n || ""];
    if (v) el.textContent = v;
  });
}

/** 切换语言: 持久化 + <html lang>/静态文案 + 通知订阅者重渲染 */
export function setLang(next: Lang) {
  if (!isLang(next) || current === next) return;
  // URL 显式指定的语言优先级最高: 切换时同步改写 URL 参数, 否则下次加载又被 URL 覆盖回去
  const urlLang = fromUrl();
  if (urlLang && urlLang !== next && typeof window !== "undefined") {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", next);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch {
      /* 非标准 URL(自定义 WebView scheme)时忽略 */
    }
  }
  current = next;
  saveJson(LANG_KEY, next);
  applyDocument();
  emit();
}

/** 应用启动: 把检测结果落到 <html lang> 与 index.html 静态文案(boot 脚本已预切, 此处幂等对齐) */
export function initLang() {
  current = detectLang();
  applyDocument();
}

export interface I18n {
  /** 按当前语言取文案(绑定 lang, 与模块级 t 同语义) */
  t: (key: string, params?: Params) => string;
  lang: Lang;
  setLang: (next: Lang) => void;
}

/** 组件内语言态: 切换语言时所有调用方重渲染
 *  (外部 store 写法同 @/hooks/useSharedPolling — useSyncExternalStore + 模块级监听集) */
export function useI18n(): I18n {
  const lang = useSyncExternalStore(subscribe, getLang, getLang);
  const bind = useCallback(
    (key: string, params?: Params) => fill(DICTS[lang][key] ?? DICTS.zh[key] ?? key, params),
    [lang],
  );
  return { t: bind, lang, setLang };
}
