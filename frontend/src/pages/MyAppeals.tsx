import { useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { FiPlusCircle, FiSearch } from "react-icons/fi"
import { api } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { dueText, useI18n } from "../i18n"
import { Btn, Card, CategoryBadge, Empty, ErrorBox, Loader, StatusBadge, inputCls } from "../components/ui"
import { shortDate } from "../lib/format"

export const MyAppeals = () => {
  const { t } = useI18n()
  usePageTitle(t("my.appeals"))
  const navigate = useNavigate()
  const [number, setNumber] = useState("")
  const { data, loading, error } = useAsync(() => api.resident.overview(), [])
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const clean = number.trim()
    if (clean) navigate(`/my/appeals/${clean}`)
  }
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{t("my.appeals")}</h1>
        <Btn onClick={() => navigate("/my/new")}><FiPlusCircle className="h-4 w-4" />{t("nav.new")}</Btn>
      </header>
      <Card title={t("my.searchStatus")}>
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={number} onChange={(e) => setNumber(e.target.value)} className={`${inputCls} pl-10`} placeholder={t("my.searchPlaceholder")} aria-label={t("my.searchStatus")} />
          </div>
          <Btn type="submit"><FiSearch className="h-4 w-4" />{t("my.searchBtn")}</Btn>
        </form>
      </Card>
      {loading && <Loader />}
      {error && <ErrorBox message={error} />}
      {data && data.appeals.length === 0 && <Card><Empty title={t("acc.noAppeals")} /></Card>}
      {data && data.appeals.length > 0 && (
        <ul className="space-y-3">
          {data.appeals.map((a) => {
            const open = a.status === "new" || a.status === "in_progress"
            return (
              <li key={a.id}>
                <Link to={`/my/appeals/${a.number}`} className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300 hover:shadow">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-brand-700">№ {a.number}</span>
                    <CategoryBadge id={a.category} />
                    <span className="ml-auto"><StatusBadge status={a.status} /></span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">{a.text}</p>
                  <p className="mt-2 text-xs text-slate-400">{shortDate(a.createdAt)} · {t("appeals.col.due")}: {shortDate(a.dueDate)}{open ? ` · ${dueText(t, a.dueDate)}` : ""}</p>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}