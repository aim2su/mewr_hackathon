import { useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { FiAlertTriangle, FiArrowRight, FiClock, FiCreditCard, FiDroplet, FiSearch, FiTool } from "react-icons/fi"
import { api } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { useI18n } from "../i18n"
import { Btn, Card, CategoryBadge, ErrorBox, Loader, PageHeader, StatCard, StatusBadge, inputCls } from "../components/ui"
import { money, shortDate } from "../lib/format"

export const Dashboard = () => {
  const { t } = useI18n()
  usePageTitle(t("dash.title"))
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const stats = useAsync(() => api.stats(), [])
  const recent = useAsync(() => api.appeals.list(), [])
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    navigate(`/accounts?q=${encodeURIComponent(query.trim())}`)
  }
  return (
    <div>
      <PageHeader title={t("dash.title")} subtitle={t("dash.subtitle", { period: t("period.nov2026") })} />
      <Card className="mb-6">
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} className={`${inputCls} pl-10`} placeholder={t("dash.searchPlaceholder")} aria-label={t("dash.searchPlaceholder")} />
          </div>
          <Btn type="submit"><FiSearch className="h-4 w-4" />{t("dash.searchBtn")}</Btn>
        </form>
      </Card>
      {stats.error && <ErrorBox message={stats.error} />}
      {!stats.data && !stats.error && <Loader />}
      {stats.data && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={<FiClock className="h-4 w-4" />} label={t("dash.stat.open")} value={String(stats.data.open)} hint={t("dash.stat.openHint", { n: stats.data.appeals })} tone="bg-amber-50 text-amber-600" />
          <StatCard icon={<FiAlertTriangle className="h-4 w-4" />} label={t("dash.stat.overdue")} value={String(stats.data.overdue)} hint={t("dash.stat.overdueHint")} tone="bg-rose-50 text-rose-600" />
          <StatCard icon={<FiCreditCard className="h-4 w-4" />} label={t("dash.stat.pending")} value={String(stats.data.pendingPayments)} hint={t("dash.stat.pendingHint", { sum: money(stats.data.pendingAmount) })} tone="bg-violet-50 text-violet-600" />
          <StatCard icon={<FiDroplet className="h-4 w-4" />} label={t("dash.stat.due")} value={money(stats.data.dueTotal)} hint={t("dash.stat.dueHint", { n: stats.data.accounts })} />
        </div>
      )}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-brand-700"><FiCreditCard className="h-5 w-5" /><h2 className="font-bold">{t("dash.demo1.title")}</h2></div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{t("dash.demo1.text")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/appeals/2026-0002" className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700">{t("dash.demo1.link")}<FiArrowRight className="h-4 w-4" /></Link>
            <Link to="/accounts/acc-100003" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">{t("dash.demo1.account")}</Link>
          </div>
        </article>
        <article className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50 to-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-cyan-700"><FiTool className="h-5 w-5" /><h2 className="font-bold">{t("dash.demo2.title")}</h2></div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{t("dash.demo2.text")}</p>
          <div className="mt-4">
            <Link to="/appeals/2026-0003" className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700">{t("dash.demo2.link")}<FiArrowRight className="h-4 w-4" /></Link>
          </div>
        </article>
      </div>
      <Card title={t("dash.recent")} action={<Link to="/appeals" className="text-sm font-semibold text-brand-700 hover:underline">{t("common.allAppeals")}</Link>}>
        {recent.loading && <Loader />}
        {recent.error && <ErrorBox message={recent.error} />}
        {recent.data && (
          <ul className="divide-y divide-slate-100">
            {recent.data.slice(0, 6).map((a) => (
              <li key={a.id}>
                <Link to={`/appeals/${a.number}`} className="flex flex-wrap items-center gap-3 py-3 transition hover:bg-slate-50">
                  <span className="font-bold text-brand-700">{"\u2116"} {a.number}</span>
                  <CategoryBadge id={a.category} />
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-500">{a.text}</span>
                  <span className="text-xs text-slate-400">{shortDate(a.createdAt)}</span>
                  <StatusBadge status={a.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}