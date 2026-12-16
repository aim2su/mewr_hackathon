import { useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { FiPlusCircle, FiSearch } from "react-icons/fi"
import { api, departmentById } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { useI18n, dueText } from "../i18n"
import { Btn, Card, CategoryBadge, Empty, ErrorBox, Loader, PageHeader, StatusBadge, inputCls } from "../components/ui"
import { appealStatusMeta, daysUntil, shortDate } from "../lib/format"
import { CATEGORIES } from "../services/seed"
import type { AppealStatus, CategoryId } from "../services/types"

export const Appeals = () => {
  const { t } = useI18n()
  usePageTitle(t("nav.appeals"))
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const session = api.auth.session()
  const deptFilter = session && session.role.startsWith("dept-") ? session.departmentId : undefined
  const canCreate = !deptFilter

  const [status, setStatus] = useState<AppealStatus | "all">("all")
  const [category, setCategory] = useState<CategoryId | "all">("all")
  const [query, setQuery] = useState(params.get("q") ?? "")
  const { data, loading, error } = useAsync(() => api.appeals.list({ status, category, query, departmentId: deptFilter }), [status, category, query, deptFilter])
  const accounts = useAsync(() => api.accounts.list(), [])

  const accountName = (accountId: string) => {
    const account = accounts.data?.find((a) => a.id === accountId)
    return account ? t("appeals.residentLine", { name: account.resident, number: account.number }) : accountId
  }

  return (
    <div>
      <PageHeader title={t("appeals.title")} subtitle={t("appeals.subtitle")} actions={canCreate ? <Btn onClick={() => navigate("/appeals/new")}><FiPlusCircle className="h-4 w-4" />{t("nav.new")}</Btn> : undefined} />
      <Card className="mb-6">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} className={`${inputCls} pl-10`} placeholder={t("appeals.searchPlaceholder")} aria-label={t("appeals.searchPlaceholder")} />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value as AppealStatus | "all")} className={inputCls}>
            <option value="all">{t("appeals.allStatuses")}</option>
            {(Object.keys(appealStatusMeta) as AppealStatus[]).map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
          </select>
          <select value={category} onChange={(e) => setCategory(e.target.value as CategoryId | "all")} className={inputCls}>
            <option value="all">{t("appeals.allCategories")}</option>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{t(`cat.${c.id}`)}</option>)}
          </select>
        </div>
      </Card>
      {loading && <Loader />}
      {error && <ErrorBox message={error} />}
      {data && data.length === 0 && <Card><Empty title={t("appeals.emptyTitle")} text={t("appeals.emptyText")} /></Card>}
      {data && data.length > 0 && (
        <Card title={t("appeals.count", { n: data.length })}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
                  <th className="pb-3 pr-4 font-semibold">{t("appeals.col.num")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("acc.col.date")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("accounts.col.resident")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("appeals.col.category")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("appeals.col.dept")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("appeals.col.due")}</th>
                  <th className="pb-3 font-semibold">{t("acc.col.status")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((a) => {
                  const open = a.status === "new" || a.status === "in_progress"
                  const left = daysUntil(a.dueDate)
                  return (
                    <tr key={a.id} className="cursor-pointer transition hover:bg-slate-50" onClick={() => navigate(`/appeals/${a.number}`)}>
                      <td className="py-3 pr-4"><Link to={`/appeals/${a.number}`} className="font-bold text-brand-700 hover:underline">{a.number}</Link></td>
                      <td className="py-3 pr-4 text-slate-500">{shortDate(a.createdAt)}</td>
                      <td className="py-3 pr-4 text-xs text-slate-500">{accountName(a.accountId)}</td>
                      <td className="py-3 pr-4"><CategoryBadge id={a.category} /></td>
                      <td className="py-3 pr-4 text-xs text-slate-500">{t(`dept.${a.departmentId}.short`)}</td>
                      <td className="py-3 pr-4">
                        <p>{shortDate(a.dueDate)}</p>
                        <p className={`text-xs ${open && left < 0 ? "font-bold text-rose-600" : open && left === 0 ? "font-semibold text-amber-600" : "text-slate-400"}`}>{open ? dueText(t, a.dueDate) : t("due.done")}</p>
                      </td>
                      <td className="py-3"><StatusBadge status={a.status} /></td>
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