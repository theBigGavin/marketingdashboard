import { useState } from "react";
import { ListOrdered } from "lucide-react";
import { Panel, type PanelZoomProps } from "./Panel";
import { QuoteRow } from "./QuoteRow";
import { usePolling } from "@/hooks/usePolling";
import { api } from "@/lib/api";
import { POLL } from "@/lib/intervals";
import { fmtYuan } from "@/lib/format";
import { isTv } from "@/lib/tv";
import { TabBar } from "./SharedUI";
import { useI18n } from "@/i18n";

type Tab = "hot" | "up" | "down";
/** label 存字典 key(渲染处 t() 取文案), 语言切换时 tab 名跟随重渲染 */
const TABS: { key: Tab; labelKey: string; sort: "amount" | "changepercent"; asc: 0 | 1 }[] = [
  { key: "hot", labelKey: "rank.hot", sort: "amount", asc: 0 },
  { key: "up", labelKey: "rank.topGainers", sort: "changepercent", asc: 0 },
  { key: "down", labelKey: "rank.topLosers", sort: "changepercent", asc: 1 },
];

/** 个股榜单:热门(成交额) / 涨幅 / 跌幅 */
export function RankPanel({ className = "", ...zoomProps }: { className?: string } & PanelZoomProps) {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("hot");
  const conf = TABS.find((x) => x.key === tab)!;
  const { data, error } = usePolling(() => api.rank(conf.sort, conf.asc, isTv ? 15 : 30), POLL.RANK, [tab]);

  return (
    <Panel
      className={className}
      {...zoomProps}
      title={t("rank.title")}
      icon={<ListOrdered size={14} />}
      accent="#fbbf24"
      right={
        <TabBar tabs={TABS.map((x) => ({ key: x.key, label: t(x.labelKey) }))} active={tab} onChange={setTab} accent="amber" />
      }
    >
      <div className="h-full overflow-y-auto p-1.5">
        <div className="flex items-center justify-between px-2 py-1 text-meta text-db-muted">
          <span>{t("rank.colRank")}</span>
          <span>{t("rank.sub")}</span>
        </div>
        {data?.map((s, i) => (
          <QuoteRow
            key={s.symbol}
            code={s.symbol}
            name={s.name}
            rank={i + 1}
            amount={s.amount > 0 ? fmtYuan(s.amount) : undefined}
            turnover={s.turnover > 0 ? `${s.turnover.toFixed(1)}%` : undefined}
            spark
            boards
            flow
          />
        ))}
        {!data && (
          <div className="p-6 text-center text-body text-db-faint">
            {error ? <span className="text-rose-400/80">{t("rank.errorRetrying")}<br />{error}</span> : t("rank.loading")}
          </div>
        )}
      </div>
    </Panel>
  );
}
