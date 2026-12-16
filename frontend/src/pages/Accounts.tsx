import { useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { FiPlusCircle, FiSearch } from "react-icons/fi"
import { api, calculate } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { useI18n } from "../i18n"
import { Btn, Card, Empty, ErrorBox, Loader, PageHeader, inputCls } from "../components/ui"
import { money, num } from "../lib/format"
import { TARIFF } from "../services/seed"

export const Accounts = () => {
  const { t } = useI18n()
  usePageTitle(t("accounts.title"))
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get("q") ?? "")
  const navigate = useNavigate()
  const { data, loading, error } = useAsync(() => api.accounts.list(query), [query])
  const change = (value: string) => {
    setQuery(value)
    setParams(value ? { q: value } : {}, { replace: true })
  }
  return (
    <div>
      <PageHeader title={t("accounts.title")} subtitle={t("accounts.subtitle", { period: t("period.nov2026.cap"), tariff: money(TARIFF.value), service: t("service.water") })} actions={<Btn onClick={() => navigate("/accounts/new")}><FiPlusCircle className="h-4 w-4" />{t("accounts.addBtn")}</Btn>} />
      <Card className="mb-6">
        <div className="relative">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => change(e.target.value)} className={`${inputCls} pl-10`} placeholder={t("accounts.searchPlaceholder")} aria-label={t("accounts.searchPlaceholder")} />
        </div>
      </Card>
      {loading && <Loader />}
      {error && <ErrorBox message={error} />}
      {data && data.length === 0 && <Card><Empty title={t("accounts.emptyTitle")} text={t("accounts.emptyText")} /></Card>}
      {data && data.length > 0 && (
        <Card title={t("accounts.found", { n: data.length })}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
                  <th className="pb-3 pr-4 font-semibold">{t("accounts.col.number")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("accounts.col.resident")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("accounts.col.volume")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("accounts.col.accrual")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("accounts.col.balance")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("accounts.col.paid")}</th>
                  <th className="pb-3 font-semibold">{t("accounts.col.due")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((account) => {
                  const calc = calculate(account)
                  return (
                    <tr key={account.id} className="transition hover:bg-slate-50">
                      <td className="py-3 pr-4"><Link to={`/accounts/${account.id}`} className="font-bold text-brand-700 hover:underline">{account.number}</Link></td>
                      <td className="py-3 pr-4"><p className="font-semibold text-slate-800">{account.resident}</p><p className="text-xs text-slate-400">{account.address}</p></td>
                      <td className="py-3 pr-4">{num(calc.volume)}</td>
                      <td className="py-3 pr-4">{money(calc.accrual)}</td>
                      <td className={`py-3 pr-4 ${calc.previousBalance > 0 ? "text-rose-600" : calc.previousBalance < 0 ? "text-emerald-600" : "text-slate-400"}`}>{money(calc.previousBalance)}</td>
                      <td className="py-3 pr-4">
                        <p>{money(calc.confirmedTotal)}</p>
                        {calc.pendingTotal > 0 && <p className="text-xs font-semibold text-amber-600">{t("accounts.pendingPlus", { sum: money(calc.pendingTotal) })}</p>}
                      </td>
                      <td className={`py-3 font-bold ${calc.due > 0 ? "text-slate-900" : "text-emerald-600"}`}>{money(Math.max(calc.due, 0))}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}