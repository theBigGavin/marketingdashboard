import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Globe, LineChart, Moon, Plug, Star, Sun, Wrench, Zap } from "lucide-react";
import { useI18n } from "@/i18n";

function useTheme() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("mrd-theme-v1");
      if (saved) return saved === "dark";
    } catch { /* localStorage 不可用时使用默认主题 */ }
    return true;
  });
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try { localStorage.setItem("mrd-theme-v1", dark ? "dark" : "light"); } catch { /* localStorage 不可用时使用默认主题 */ }
  }, [dark]);
  return { dark, toggle: () => setDark((d) => !d) };
}

const iconCls = "h-6 w-6 text-cyan-600 dark:text-cyan-400";

// 文案走字典(key 引用, 渲染时 t()), 图标与数值留在模块级常量避免每次重建
const stats = [
  { value: "50+", labelKey: "pro.stat.stars" },
  { value: "¥0", labelKey: "pro.stat.apiKeyCost" },
  { value: "6", labelKey: "pro.stat.assetClasses" },
  { value: "24h", labelKey: "pro.stat.autoRefresh" },
];

const features = [
  { icon: Plug, titleKey: "pro.feature.noKeys", descKey: "pro.feature.noKeysText" },
  { icon: Globe, titleKey: "pro.feature.allMarkets", descKey: "pro.feature.allMarketsText" },
  { icon: Wrench, titleKey: "pro.feature.noOps", descKey: "pro.feature.noOpsText" },
  { icon: Zap, titleKey: "pro.feature.alwaysLatest", descKey: "pro.feature.alwaysLatestText" },
];

const proFeatures = ["pro.proF1", "pro.proF2", "pro.proF3", "pro.proF4"] as const;
const selfHostFeatures = ["pro.selfHostF1", "pro.selfHostF2", "pro.selfHostF3", "pro.selfHostF4"] as const;

export default function ProLanding() {
  const { t } = useI18n();
  const { dark, toggle } = useTheme();
  const [email, setEmail] = useState("");
  const [need, setNeed] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setState("error"); return; }
    setState("sending");
    try {
      const r = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, need }),
      });
      if (!r.ok) throw new Error("fail");
      setState("done");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      {/* 渐变光晕背景 */}
      <div className="pointer-events-none absolute inset-x-0 -top-40 h-[560px] bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.18),transparent_60%)]" />
      <div className="pointer-events-none absolute -right-40 top-1/3 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.10),transparent_70%)]" />

      <div className="relative mx-auto max-w-6xl px-6 py-8">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <LineChart className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
            {t("brand.title")} <span className="text-cyan-600 dark:text-cyan-400">Pro</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              aria-label={t("pro.themeToggle")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm text-foreground hover:border-cyan-600 dark:hover:border-cyan-400"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {dark ? t("pro.themeLight") : t("pro.themeDark")}
            </button>
            <a href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-cyan-600 dark:hover:text-cyan-300">
              <ArrowLeft className="h-4 w-4" /> {t("pro.freeDemo")}
            </a>
          </div>
        </header>

        {/* Hero 分栏 */}
        <div className="mt-14 grid items-center gap-12 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-600/40 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-700 dark:text-cyan-300">
              <Star className="h-3.5 w-3.5" /> {t("pro.badge")}
            </div>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              {t("pro.heroNoKeys")}
              <br />
              {t("pro.heroTitle")}
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
              {t("pro.heroLead")}{" "}
              {t("pro.heroSub")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#join" className="inline-flex items-center gap-2 rounded-lg !bg-cyan-600 px-6 py-3 font-semibold text-white hover:!bg-cyan-500">
                {t("pro.submit")} <ArrowRight className="h-4 w-4" />
              </a>
              <a href="/" className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 font-medium text-foreground hover:border-cyan-600 hover:text-cyan-700 dark:hover:text-cyan-300">
                {t("pro.freeDemoCta")}
              </a>
            </div>
            {/* 信任数字带 */}
            <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.labelKey}>
                  <div className="text-2xl font-bold text-cyan-700 dark:text-cyan-300">{s.value}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{t(s.labelKey)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 产品截图 */}
          <div className="relative">
            <div className="absolute -inset-4 rounded-2xl bg-cyan-500/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
              <div className="flex items-center gap-1.5 border-b border-border bg-muted px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                <span className="ml-3 text-xs text-muted-foreground">mrd.hermes.cc.cd</span>
              </div>
              <img src="/pro/screenshot.png" alt={t("pro.shotAlt")} className="w-full" loading="lazy" />
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-24">
          <h2 className="text-center text-2xl font-bold md:text-3xl">{t("pro.whyTitle")}</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.titleKey} className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-cyan-600/50">
                <f.icon className={iconCls} />
                <div className="mt-4 text-lg font-semibold">{t(f.titleKey)}</div>
                <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(f.descKey)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Pro vs OSS */}
        <div className="mt-24">
          <h2 className="text-center text-2xl font-bold md:text-3xl">{t("pro.priceTitle")}</h2>
          <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-cyan-600/40 bg-cyan-500/5 p-6">
              <div className="text-lg font-semibold text-cyan-700 dark:text-cyan-300">{t("pro.proTitle")}</div>
              <ul className="mt-4 space-y-2.5 text-sm">
                {proFeatures.map((k) => (
                  <li key={k} className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" /> {t(k)}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="text-lg font-semibold">{t("pro.selfHostTitle")}</div>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                {selfHostFeatures.map((k) => (
                  <li key={k}>{t(k)}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Join form */}
        <div id="join" className="mx-auto mt-24 max-w-xl">
          <h2 className="text-center text-2xl font-bold md:text-3xl">{t("pro.ctaTitle")}</h2>
          <p className="mt-3 text-center text-sm text-muted-foreground">{t("pro.ctaSub")}</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("login.emailPlaceholder")}
              required
              className="w-full rounded-lg border border-border bg-card px-4 py-3 text-foreground placeholder:text-muted-foreground outline-none focus:border-cyan-600"
            />
            <textarea
              value={need}
              onChange={(e) => setNeed(e.target.value)}
              placeholder={t("pro.leadLabel")}
              rows={3}
              className="w-full rounded-lg border border-border bg-card px-4 py-3 text-foreground placeholder:text-muted-foreground outline-none focus:border-cyan-600"
            />
            <button
              type="submit"
              disabled={state === "sending" || state === "done"}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg !bg-cyan-600 py-3 font-semibold text-white hover:!bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {state === "sending" ? t("pro.submitting") : state === "done" ? (<><Check className="h-5 w-5" /> {t("pro.done")}</>) : t("pro.submit")}
            </button>
            {state === "error" && <div className="text-center text-sm text-red-500">{t("pro.badEmail")}</div>}
          </form>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            {t("pro.ossLabel")}<a className="text-cyan-700 hover:underline dark:text-cyan-400" href="https://github.com/theBigGavin/marketingdashboard" target="_blank" rel="noreferrer">github.com/theBigGavin/marketingdashboard</a>
          </p>
        </div>
      </div>
    </div>
  );
}
