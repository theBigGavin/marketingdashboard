/** 中文字典 — 全站 UI 文案的单一事实源。
 *  t() 未命中 key 时回落到本表原文(中文零回归), 因此这里写的值必须与迁移前渲染结果逐字节一致。
 *  key 规范见 docs/i18n.md: 扁平 `.` 分层 `模块.面板.用途`; 占位符用 `{name}`, 由 t(key, { name }) 填充。 */
export const zh = {
  "app.pageLoading": "页面加载中…",
  "common.loading": "{what}加载中…",
  "common.noData": "暂无数据",
  "common.retry": "数据获取失败，点击重试",
};
