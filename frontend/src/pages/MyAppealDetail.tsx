import { Link, useParams } from "react-router-dom"
import { FiArrowLeft, FiClock, FiPrinter } from "react-icons/fi"
import { api } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { channelText, dueText, useI18n } from "../i18n"
import { Card, CategoryBadge, CopyBtn, ErrorBox, Loader, PaymentBadge, StatusBadge, StatusStepper } from "../components/ui"
import { dateTimeRu, daysUntil, money, shortDate } from "../lib/format"

export const MyAppealDetail = () => {
  const { t } = useI18n()
  const { number = "" } = useParams()
  const { data, loading, error } = useAsync(() => api.resident.appeal(number), [number])
  usePageTitle(t("ap.pageTitle", { number }))
  if (loading) return <Loader />
  if (error) return (
    <div className="space-y-4">
      <Link to="/my/appeals" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"><FiArrowLeft className="h-4 w-4" />{t("my.appeals")}</Link>
      <ErrorBox message={t("my.notFound")} />
    </div>
  )
  if (!data) return null
  const { appeal, account, calculation } = data
  const payment = appeal.paymentId ? account.payments.find((p) => p.id === appeal.paymentId) : undefined
  const open = appeal.status === "new" || appeal.status === "in_progress"
  const left = daysUntil(appeal.dueDate)
  return (
    <div className="space-y-5">
      <Link to="/my/appeals" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"><FiArrowLeft className="h-4 w-4" />{t("my.appeals")}</Link>
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{t("ap.title", { number: appeal.number })}</h1>
        <StatusBadge status={appeal.status} />
      </header>
      <Card>
        <dl className="space-y-2 text-sm">
          <div className="flex flex-wrap justify-between gap-2"><dt className="text-slate-500">{t("my.createdAt")}</dt><dd className="font-semibold">{dateTimeRu(appeal.createdAt)} {"\u00b7"} {channelText(t, appeal.channel)}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt className="text-slate-500">{t("appeals.col.category")}</dt><dd><CategoryBadge id={appeal.category} /></dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt className="text-slate-500">{t("appeals.col.dept")}</dt><dd className="font-semibold">{t(`dept.${appeal.departmentId}`)}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt className="text-slate-500">{t("appeals.col.due")}</dt><dd className={`font-semibold ${open && left < 0 ? "text-rose-600" : open && left === 0 ? "text-amber-600" : ""}`}>{shortDate(appeal.dueDate)}{open ? ` \u00b7 ${dueText(t, appeal.dueDate)}` : ` \u00b7 ${t("due.done")}`}</dd></div>
        </dl>
      </Card>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><StatusStepper status={appeal.status} /></div>
      <Card title={t("ap.textTitle")}>
        <blockquote className="border-l-4 border-brand-300 pl-4 text-sm leading-relaxed text-slate-700">{appeal.text}</blockquote>
          {appeal.attachments && appeal.attachments.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-sm font-bold text-slate-700">{t("att.gallery")}</p>
              <div className="flex flex-wrap gap-2">
                {appeal.attachments.map((a) => (
                  <a key={a.id} href={a.dataUrl} target="_blank" rel="noreferrer" className="block h-20 w-20 overflow-hidden rounded-xl border border-slate-200">
                    <img src={a.dataUrl} alt={a.name} className="h-full w-full object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}
      </Card>
      {payment && (
        <Card title={t("ap.paymentTitle")}>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-lg font-extrabold">{money(payment.amount)}</span>
            <span className="text-slate-400">{shortDate(payment.date)}</span>
            <PaymentBadge status={payment.status} />
          </div>
          {payment.status === "pending" && <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700">{t("acc.pendingNote", { sum: money(payment.amount), rest: money(Math.max(calculation.dueAfterPending, 0)) })}</p>}
        </Card>
      )}
      {appeal.resolution && (
        <Card title={t("ap.resolutionTitle")} action={<div className="flex items-center gap-2"><CopyBtn text={appeal.resolution} /><Link to={`/print/appeal/${appeal.number}`} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"><FiPrinter className="h-4 w-4" />{t("print.answerBtn")}</Link></div>}>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="whitespace-pre-line text-sm leading-relaxed text-emerald-900">{appeal.resolution}</p>
          </div>
        </Card>
      )}
      {!appeal.resolution && (
        <p className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700"><FiClock className="mt-0.5 h-4 w-4 shrink-0" />{t("my.answerPending", { date: shortDate(appeal.dueDate) })}</p>
      )}
      <Card title={t("ap.historyTitle")}>
        <ol className="space-y-4">
          {appeal.events.map((ev, i) => (
            <li key={ev.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className={`mt-1 h-3 w-3 shrink-0 rounded-full ${i === appeal.events.length - 1 ? "bg-brand-600" : "bg-brand-200"}`} />
                {i < appeal.events.length - 1 && <span className="w-px flex-1 bg-slate-200" />}
              </div>
              <div className="pb-1">
                <p className="text-sm font-bold text-slate-800">{ev.title}</p>
                <p className="text-xs text-slate-400">{dateTimeRu(ev.date)}</p>
                <p className="mt-1 text-sm text-slate-600">{ev.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  )
}