/** 英文字典 — key 必须与 zh.ts 完全一致(`satisfies Dict` 在 tsc 层强制), 值内不得出现中日韩字符
 *  (由 src/i18n/index.test.ts 断言)。字典只放 UI chrome; 后端数据文案见 glossary 规则。 */
import type { Dict } from "./index";

export const en = {
  "app.pageLoading": "Loading page…",
  "common.loading": "Loading {what}…",
  "common.noData": "No data",
  "common.retry": "Failed to load, click to retry",
} satisfies Dict;
