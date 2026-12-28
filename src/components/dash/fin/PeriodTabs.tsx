import { useFin } from "./FinContext";
import { useI18n } from "@/i18n";

/** 宏观面板共用报告期切换(当期·披露中 / 上一期·全市场), 状态在 FinContext 同步 */
export function PeriodTabs() {
  const { period, setPeriod, periods } = useFin();
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-1 text-meta">
      {periods.map((p) => (
        <button
          key={p.value}
          onClick={() => setPeriod(p.value)}
          className={`flex h-[22px] items-center rounded px-2 ${
            period === p.value ? "bg-cyan-500/20 text-cyan-300" : "text-db-tertiary hover:text-db-primary"
          }`}
        >
          {p.base}
          {p.disclosing && t("fin.period.disclosing")}
        </button>
      ))}
    </div>
  );
}
