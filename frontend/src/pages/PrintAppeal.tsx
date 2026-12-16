import { Link, Navigate, useParams } from "react-router-dom"
import { FiArrowLeft, FiDroplet, FiPrinter } from "react-icons/fi"
import { api } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { channelText, useI18n } from "../i18n"
import { Btn, ErrorBox, Loader, PaymentBadge } from "../components/ui"
import { dateTimeRu, money, num, shortDate } from "../lib/format"

export const PrintAppeal = () => {
  const { t } = useI18n()
  const { number = "" } = useParams()
  const { data, loading, error } = useAsync(() => api.appeals.get(number), [number])
  usePageTitle(t("print.docAnswer"))
  if (loading) return <Loader />
  if (error) return <ErrorBox message={error} />
  if (!data) return null
  const session = api.auth.session()
  if (!session) return <Navigate to="/login" replace />
  if (session.role === "resident" && session.accountId !== data.account.id) return <Navigate to="/my" replace />
  const { appeal, account, calculation } = data
  const c = calculation
  const payment = appeal.paymentId ? account.payments.find((p) => p.id === appeal.paymentId) : undefined
  return (
    <div className="min-h-screen bg-slate-200 py-8 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-4 flex max-w-[820px] flex-wrap items-center justify-between gap-3 px-4">
        <Link to={`/appeals/${appeal.number}`} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-700"><FiArrowLeft className="h-4 w-4" />{t("print.back")}</Link>
        <div className="flex items-center gap-3">
          <p className="hidden text-xs text-slate-500 sm:block">{t("print.hint")}</p>
          <Btn onClick={() => window.print()}><FiPrinter className="h-4 w-4" />{t("print.print")}</Btn>
        </div>
      </div>
      <article className="mx-auto max-w-[820px] bg-white px-10 py-10 shadow-lg print:max-w-none print:px-0 print:py-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-brand-600 pb-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white"><FiDroplet className="h-6 w-6" /></span>
            <div>
              <p className="text-lg font-extrabold text-slate-900">{t("org.name")}</p>
              <p className="text-xs text-slate-500">{t("org.tagline")}</p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p>{t("print.phone")}</p>
            <p className="mt-1">{t("print.generated")}: {dateTimeRu(new Date().toISOString())}</p>
          </div>
        </header>
        <h1 className="mt-6 text-xl font-extrabold text-slate-900">{t("print.docAnswer")} № {appeal.number}</h1>
        <dl className="mt-4 space-y-1.5 text-sm">
          <div className="flex gap-2"><dt className="w-44 shrink-0 text-slate-500">{t("dash.demo1.account")}</dt><dd className="font-bold">{account.number} · {account.resident}</dd></div>
          <div className="flex gap-2"><dt className="w-44 shrink-0 text-slate-500">{t("print.address")}</dt><dd>{account.address}</dd></div>
          <div className="flex gap-2"><dt className="w-44 shrink-0 text-slate-500">{t("appeals.col.category")}</dt><dd>{t(`cat.${appeal.category}`)}</dd></div>
          <div className="flex gap-2"><dt className="w-44 shrink-0 text-slate-500">{t("appeals.col.dept")}</dt><dd>{t(`dept.${appeal.departmentId}`)}</dd></div>
          <div className="flex gap-2"><dt className="w-44 shrink-0 text-slate-500">{t("acc.col.date")}</dt><dd>{dateTimeRu(appeal.createdAt)} · {channelText(t, appeal.channel)}</dd></div>
          <div className="flex gap-2"><dt className="w-44 shrink-0 text-slate-500">{t("appeals.col.due")}</dt><dd>{shortDate(appeal.dueDate)}</dd></div>
          <div className="flex gap-2"><dt className="w-44 shrink-0 text-slate-500">{t("acc.col.status")}</dt><dd className="font-semibold">{t(`status.${appeal.status}`)}</dd></div>
        </dl>
        <h2 className="mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">{t("ap.textTitle")}</h2>
        <blockquote className="mt-2 border-l-4 border-brand-300 pl-4 text-sm leading-relaxed text-slate-700">{appeal.text}</blockquote>
        {payment && (
          <p className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <span className="font-semibold">{t("ap.paymentTitle")}:</span>
            <span className="font-bold">{money(payment.amount)}</span>
            <span className="text-slate-500">{shortDate(payment.date)}</span>
            <PaymentBadge status={payment.status} />
          </p>
        )}
        {appeal.resolution && (
          <section className="mt-6">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{t("ap.resolutionTitle")}</h2>
            <div className="mt-2 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-emerald-900">{appeal.resolution}</p>
            </div>
          </section>
        )}
        <h2 className="mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">{t("acc.calcTitle", { period: t("period.nov2026") })}</h2>
        <table className="mt-2 w-full text-sm">
          <tbody className="divide-y divide-slate-200">
            <tr><td className="py-2 text-slate-500">{t("acc.row.volume")}</td><td className="py-2 text-right font-semibold">{num(c.volume)} м³</td></tr>
            <tr><td className="py-2 text-slate-500">{t("acc.row.tariff")}</td><td className="py-2 text-right font-semibold">{money(c.tariff)} {t("common.perM3")}</td></tr>
            <tr><td className="py-2 text-slate-500">{t("acc.row.accrual")}</td><td className="py-2 text-right font-semibold">{money(c.accrual)}</td></tr>
            <tr><td className="py-2 text-slate-500">{t("acc.row.balance")}</td><td className="py-2 text-right font-semibold">{money(c.previousBalance)}</td></tr>
            <tr><td className="py-2 text-slate-500">{t("acc.row.paid")}</td><td className="py-2 text-right font-semibold">− {money(c.confirmedTotal)}</td></tr>
            <tr className="border-t-2 border-slate-800"><td className="py-3 text-base font-extrabold">{c.due < 0 ? t("acc.row.overpay") : t("acc.row.total")}</td><td className="py-3 text-right text-lg font-extrabold text-brand-700">{money(Math.abs(c.due))}</td></tr>
          </tbody>
        </table>
        {!appeal.resolution && (
          <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-700">
            {c.explanation.map((line, i) => <li key={i}>{line}</li>)}
          </ol>
        )}
        <footer className="mt-8 flex items-end justify-between gap-6 border-t border-slate-200 pt-5 text-sm">
          <div>
            <p className="text-slate-500">{t("print.signature")}</p>
            <p className="mt-6 w-56 border-b border-slate-400" />
          </div>
          <p className="max-w-[260px] text-right text-xs text-slate-400">{t("print.demoNote")}</p>
        </footer>
      </article>
    </div>
  )
}