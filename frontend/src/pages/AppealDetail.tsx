import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { FiArrowLeft, FiCheckCircle, FiInfo, FiSend, FiPrinter } from "react-icons/fi"
import { api } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { channelText, dueText, methodText, useI18n } from "../i18n"
import { Btn, Card, CategoryBadge, CopyBtn, ErrorBox, Field, Loader, PageHeader, PaymentBadge, Spinner, StatusBadge, StatusStepper, inputCls } from "../components/ui"
import { dateTimeRu, daysUntil, money, shortDate } from "../lib/format"
import { DEPARTMENTS } from "../services/seed"

export const AppealDetail = () => {
  const { t } = useI18n()
  const { number = "" } = useParams()
  const { data, loading, error, reload } = useAsync(() => api.appeals.get(number), [number])
  const [answer, setAnswer] = useState("")
  const [busy, setBusy] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [transferDept, setTransferDept] = useState("")
  const [updateCrit, setUpdateCrit] = useState<"high" | "medium" | "low">("medium")
  usePageTitle(t("ap.pageTitle", { number }))
  useEffect(() => {
    if (data && data.appeal.status === "in_progress" && !answer) {
      api.appeals.suggest(data.appeal.id).then(setAnswer).catch(() => undefined)
    }
    if (data) setUpdateCrit(data.appeal.criticality)
  }, [data])
  const run = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key)
    setActionError(null)
    try {
      await fn()
      reload()
    } catch (e) {
      setActionError(e instanceof Error ? e.message : t("ap.actionFail"))
    }
    setBusy(null)
  }
  if (loading) return <Loader />
  if (error) return <ErrorBox message={error} />
  if (!data) return null
  const { appeal, account, calculation, category } = data
  const payment = appeal.paymentId ? account.payments.find((p) => p.id === appeal.paymentId) : undefined
  const open = appeal.status === "new" || appeal.status === "in_progress"
  const left = daysUntil(appeal.dueDate)
  return (
    <div>
      <Link to="/appeals" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"><FiArrowLeft className="h-4 w-4" />{t("common.backAppeals")}</Link>
      <PageHeader title={t("ap.title", { number: appeal.number })} subtitle={t("ap.subtitle", { date: dateTimeRu(appeal.createdAt), channel: channelText(t, appeal.channel) })} actions={<StatusBadge status={appeal.status} />} />
      {actionError && <div className="mb-6"><ErrorBox message={actionError} /></div>}
      <Card className="mb-6">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t("dash.demo1.account")}</dt>
            <dd className="mt-1"><Link to={`/accounts/${account.id}`} className="font-bold text-brand-700 hover:underline">{account.number}</Link><p className="text-xs text-slate-500">{account.resident}</p></dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t("appeals.col.category")}</dt>
            <dd className="mt-1"><CategoryBadge id={appeal.category} /><p className="mt-1 text-xs text-slate-400">{t(`cat.${appeal.category}.desc`)}</p></dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t("appeals.col.dept")}</dt>
            <dd className="mt-1 text-sm font-bold text-slate-800">{t(`dept.${appeal.departmentId}`)}</dd>
            <p className="text-xs text-slate-500">{data.department.phone}</p>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t("appeals.col.due")}</dt>
            <dd className="mt-1 text-sm font-bold text-slate-800">{shortDate(appeal.dueDate)}</dd>
            <p className={`text-xs ${open && left < 0 ? "font-bold text-rose-600" : open && left === 0 ? "font-semibold text-amber-600" : "text-slate-400"}`}>{open ? dueText(t, appeal.dueDate) : t("due.done")} · {t("ap.norm", { n: category.days })}</p>
          </div>
        </dl>
      </Card>
      <div className="mb-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><StatusStepper status={appeal.status} /></div>
      <Card title={t("ap.textTitle")} className="mb-6">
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
        <Card title={t("ap.paymentTitle")} className="mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-lg font-extrabold text-slate-900">{money(payment.amount)}</p>
            <p className="text-sm text-slate-500">{t("ap.paymentFrom", { date: shortDate(payment.date), method: methodText(t, payment.method) })}</p>
            <PaymentBadge status={payment.status} />
          </div>
          {payment.status === "pending" && (
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="rounded-xl bg-slate-100 px-4 py-2 font-semibold text-slate-700">{t("ap.nowDue", { sum: money(Math.max(calculation.due, 0)) })}</span>
                <FiSend className="h-4 w-4 text-slate-300" />
                <span className="rounded-xl bg-emerald-50 px-4 py-2 font-semibold text-emerald-700">{t("ap.afterDue", { sum: money(Math.max(calculation.dueAfterPending, 0)) })}</span>
              </div>
              <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700"><FiInfo className="mt-0.5 h-4 w-4 shrink-0" />{t("ap.pendingInfo")}</p>
              {open && <Btn variant="success" disabled={busy !== null} onClick={() => run("confirm", () => api.accounts.confirmPayment(account.id, payment.id))}>{busy === "confirm" ? <Spinner className="h-4 w-4" /> : <FiCheckCircle className="h-4 w-4" />}{t("ap.confirmBtn")}</Btn>}
            </div>
          )}
          {payment.status === "confirmed" && <p className="mt-3 flex items-center gap-2 text-sm text-emerald-600"><FiCheckCircle className="h-4 w-4" />{t("ap.paymentConfirmed")}</p>}
        </Card>
      )}
      {open && (
        <Card title={t("ap.actionsTitle")} className="mb-6">
          <div className="space-y-5">
            {appeal.status === "new" && (
              <div className="flex flex-wrap items-center gap-3">
                <Btn disabled={busy !== null} onClick={() => run("start", () => api.appeals.start(appeal.id))}>{busy === "start" ? <Spinner className="h-4 w-4" /> : <FiSend className="h-4 w-4" />}{t("ap.startBtn", { dept: t(`dept.${appeal.departmentId}.short`) })}</Btn>
                <p className="text-sm text-slate-500">{t("ap.startHint")}</p>
              </div>
            )}
            {appeal.status === "in_progress" && (
              <div className="space-y-3">
                {appeal.category === "payment" && payment?.status === "pending" && <p className="text-sm text-slate-500">{t("ap.paymentHint")}</p>}
                <Field label={t("ap.answerLabel")}>
                  <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={6} className={inputCls} placeholder={t("ap.answerPlaceholder")} />
                </Field>
                <div className="flex flex-wrap items-center gap-3">
                  <Btn disabled={busy !== null || answer.trim().length < 10} onClick={() => run("resolve", () => api.appeals.resolve(appeal.id, answer))}>{busy === "resolve" ? <Spinner className="h-4 w-4" /> : <FiCheckCircle className="h-4 w-4" />}{t("ap.resolveBtn")}</Btn>
                  <p className="text-xs text-slate-400">{t("ap.draftHint")}</p>
                </div>
              </div>
            )}
            <div className="border-t border-slate-100 pt-4">
              <span className="mb-1.5 block text-sm font-semibold text-slate-600">{t("ap.updateLabel")}</span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label={t("ap.criticalityLabel")}>
                  <select value={updateCrit} onChange={(e) => setUpdateCrit(e.target.value as "high" | "medium" | "low")} className={inputCls}>
                    <option value="high">{t("crit.high")}</option>
                    <option value="medium">{t("crit.medium")}</option>
                    <option value="low">{t("crit.low")}</option>
                  </select>
                </Field>
                <Field label={t("ap.transferLabel")}>
                  <select value={transferDept} onChange={(e) => setTransferDept(e.target.value)} className={inputCls} aria-label={t("ap.transferLabel")}>
                    <option value="">{t("ap.transferPlaceholder")}</option>
                    {DEPARTMENTS.map((d) => <option key={d.id} value={d.id}>{t(`dept.${d.id}`)}</option>)}
                  </select>
                </Field>
              </div>
              <Btn variant="secondary" className="mt-2 w-full sm:w-auto" disabled={busy !== null} onClick={() => run("update", () => api.appeals.update(appeal.id, { departmentId: transferDept || appeal.departmentId, criticality: updateCrit }))}>
                {busy === "update" ? <Spinner className="h-4 w-4" /> : <FiSend className="h-4 w-4" />}{t("ap.updateBtn")}
              </Btn>
            </div>
          </div>
        </Card>
      )}
      {appeal.status === "resolved" && (
        <Card title={t("ap.finishTitle")} className="mb-6">
          <div className="flex flex-wrap items-center gap-3">
            <Btn variant="success" disabled={busy !== null} onClick={() => run("close", () => api.appeals.close(appeal.id))}>{busy === "close" ? <Spinner className="h-4 w-4" /> : <FiCheckCircle className="h-4 w-4" />}{t("ap.closeBtn")}</Btn>
            <p className="text-sm text-slate-500">{t("ap.closeHint")}</p>
          </div>
        </Card>
      )}
      {appeal.resolution && (
        <Card title={t("ap.resolutionTitle")} className="mb-6" action={<div className="flex items-center gap-2"><CopyBtn text={appeal.resolution} /><Link to={`/print/appeal/${appeal.number}`} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"><FiPrinter className="h-4 w-4" />{t("print.answerBtn")}</Link></div>}>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="whitespace-pre-line text-sm leading-relaxed text-emerald-900">{appeal.resolution}</p>
          </div>
          {appeal.status === "resolved" && <p className="mt-3 text-xs text-slate-400">{t("ap.channelNote", { channel: channelText(t, appeal.channel) })}</p>}
        </Card>
      )}
      <Card title={t("ap.historyTitle")}>
        <ol className="space-y-5">
          {appeal.events.map((ev, i) => (
            <li key={ev.id} className="relative flex gap-4">
              <div className="flex flex-col items-center">
                <span className={`mt-1 h-3 w-3 shrink-0 rounded-full ${i === appeal.events.length - 1 ? "bg-brand-600" : "bg-brand-200"}`} />
                {i < appeal.events.length - 1 && <span className="w-px flex-1 bg-slate-200" />}
              </div>
              <div className="pb-1">
                <p className="text-sm font-bold text-slate-800">{ev.title}</p>
                <p className="text-xs text-slate-400">{dateTimeRu(ev.date)} · {ev.author}</p>
                <p className="mt-1 text-sm text-slate-600">{ev.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  )
}