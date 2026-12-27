import { useEffect } from "react";
import { useI18n } from "@/i18n";

export type ChainEditorState = { mode: "add" | "update"; name: string; content: string } | null;
export type ChainParseState = { loading: boolean; error: string; warnings: string[] };

/** 产业链编辑弹窗(添加/更新) — 独立组件, Esc 关闭 */
export function ChainEditorDialog({
  editor,
  parseState,
  onChange,
  onClose,
  onAutoFetch,
  onSubmit,
}: {
  editor: NonNullable<ChainEditorState>;
  parseState: ChainParseState;
  onChange: (e: ChainEditorState) => void;
  onClose: () => void;
  onAutoFetch: () => void;
  onSubmit: () => void;
}) {
  const { t } = useI18n();

  // Esc 关闭
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="flex max-h-[86vh] w-[640px] max-w-[96vw] flex-col rounded-md border border-cyan-400/35 bg-db-overlay shadow-[0_0_42px_rgba(34,211,238,0.18)]">
        <div className="flex items-center justify-between border-b border-db-border/45 px-4 py-3">
          <div>
            <div className="text-metric font-semibold text-db-strong">{t(editor.mode === "add" ? "chain.editorAddTitle" : "chain.editorUpdateTitle")}</div>
            <div className="mt-0.5 text-panel-title text-db-muted">{t("chain.editorHint")}</div>
          </div>
          <button type="button" onClick={onClose} className="rounded px-2 py-1 text-metric-sm text-db-tertiary transition hover:bg-db-subtle hover:text-db-strong">{t("common.close")}</button>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          <label className="block">
            <span className="mb-1 block text-subtitle font-semibold text-db-secondary">{t("chain.editorNameLabel")}</span>
            <input value={editor.name} onChange={(e) => onChange({ ...editor, name: e.target.value })}
              readOnly={editor.mode === "update"} placeholder={t("chain.editorNamePlaceholder")}
              className="h-9 w-full rounded border border-db-border bg-slate-950/80 px-3 text-metric-sm text-db-strong outline-none transition focus:border-cyan-400/70 placeholder:text-db-faint" />
          </label>
          <div className="flex justify-end">
            <button type="button" onClick={onAutoFetch} disabled={parseState.loading}
              className="rounded border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-panel-title font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50">
              {parseState.loading ? t("chain.editorFetching") : t("chain.editorFetch")}
            </button>
          </div>
          <label className="block">
            <span className="mb-1 block text-subtitle font-semibold text-db-secondary">{t("chain.editorContentLabel")}</span>
            <textarea value={editor.content} onChange={(e) => onChange({ ...editor, content: e.target.value })}
              placeholder={t("chain.editorContentPlaceholder")}
              className="h-[240px] w-full resize-none rounded border border-db-border bg-slate-950/80 px-3 py-2 text-subtitle leading-6 text-db-primary outline-none transition placeholder:text-db-faint focus:border-cyan-400/70" />
          </label>
          {parseState.error && <div className="rounded border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-panel-title text-rose-300">{parseState.error}</div>}
          {parseState.warnings.map((w, i) => <div key={i} className="rounded border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-panel-title text-amber-300">{w}</div>)}
        </div>
        <div className="flex justify-end gap-2 border-t border-db-border/45 px-4 py-3">
          <button type="button" onClick={onClose} className="rounded border border-db-border px-3 py-1.5 text-subtitle text-db-secondary transition hover:bg-db-subtle">{t("common.cancel")}</button>
          <button type="button" onClick={onSubmit} disabled={parseState.loading}
            className="rounded border border-cyan-400/50 bg-cyan-500/15 px-3 py-1.5 text-subtitle font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-50">
            {parseState.loading ? t("common.processing") : editor.mode === "add" ? t("chain.editorCreate") : t("chain.editorSave")}
          </button>
        </div>
      </div>
    </div>
  );
}
