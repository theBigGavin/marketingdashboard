import { ArrowLeftRight, X } from "lucide-react";
import { Panel, type PanelZoomProps } from "./Panel";
import { QuoteRow } from "./QuoteRow";
import { usePolling } from "@/hooks/usePolling";
import { api } from "@/lib/api";
import { POLL } from "@/lib/intervals";
import { clsChg, fmtYuan } from "@/lib/format";
import { useI18n } from "@/i18n";

/** 实时资金流向 — 个股主力净流入 TOP(东财口径)。
 *  sectorFilter: 点击板块资金流向图选中的板块 → 拉该板块成分股主力净流入排行(东财 fs=b:板块代码) */
export function MoneyFlowPanel({
  className = "",
  sectorFilter = null,
  onClearSector,
  ...zoomProps
}: { className?: string; sectorFilter?: { code: string; name: string } | null; onClearSector?: () => void } & PanelZoomProps) {
  const { t } = useI18n();
  const { data, error } = usePolling(
    () => (sectorFilter ? api.boardMoneyflow(sectorFilter.code, 15) : api.moneyflow(15)),
    POLL.MONEYFLOW,
    [sectorFilter?.code]
  );

  const total = data?.reduce((s, d) => s + d.netIn, 0) ?? 0;

  return (
    <Panel
      className={className}
      {...zoomProps}
      title={t("flow.unit")}
      icon={<ArrowLeftRight size={14} />}
      accent="#fb7185"
      right={
        <span className="flex items-center gap-2">
          {sectorFilter && (
            <span className="flex items-center gap-1 rounded bg-rose-500/15 px-1.5 py-0.5 text-meta text-rose-300">
              {sectorFilter.name}
              <button
                type="button"
                onClick={onClearSector}
                title={t("flow.unitClear")}
                className="rounded hover:text-rose-100"
              >
                <X size={11} />
              </button>
            </span>
          )}
          <span className="text-meta text-db-muted">
            {sectorFilter ? t("flow.boardCount", { n: data?.length ?? 0 }) : t("flow.topTotal")}
            <span className={clsChg(total)}> {fmtYuan(total)}</span>
          </span>
        </span>
      }
    >
      <div className="h-full overflow-y-auto p-1.5">
        <div className="flex items-center justify-between px-2 py-1 text-meta text-db-muted">
          <span>{t("flow.unitSub")}</span>
          <span>{t("flow.tradeSub")}</span>
        </div>
        {data?.map((s) => (
          <QuoteRow
            key={s.symbol}
            code={s.symbol}
            name={s.name}
            amount={s.amount > 0 ? fmtYuan(s.amount) : undefined}
            turnover={s.turnover > 0 ? `${s.turnover.toFixed(1)}%` : undefined}
            spark
            boards
            flow
          />
        ))}
        {data && data.length === 0 && sectorFilter && (
          <div className="p-6 text-center text-body text-db-faint">
            {t("flow.emptyBoard")}
          </div>
        )}
        {!data && (
          <div className="p-6 text-center text-body text-db-faint">
            {error ? <span className="text-rose-400/80">{t("flow.errorRetrying2")}<br />{error}</span> : t("flow.loading2")}
          </div>
        )}
      </div>
    </Panel>
  );
}
