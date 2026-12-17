import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { FiArrowLeft, FiCheckCircle, FiInfo, FiPlusCircle, FiPrinter } from "react-icons/fi"
import { api } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { methodText, useI18n } from "../i18n"
import { Btn, Card, CategoryBadge, CopyBtn, Empty, ErrorBox, Loader, PageHeader, PaymentBadge, Spinner, StatusBadge } from "../components/ui"
import { money, num, shortDate } from "../lib/format"

export const AccountDetail = () => {
  const { t } = useI18n()
  const { id = "" } = useParams()
  const navigate = useNavigate()
  const calc = useAsync(() => api.accounts.calculation(id), [id])
  const appeals = useAsync(() => api.appeals.list({ accountId: id }), [id])
  const [confirming, setConfirming] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null)
  usePageTitle(calc.data ? t("acc.pageTitle", { number: calc.data.account.number }) : t("accounts.title"))
  const confirm = async (paymentId: string) => {
    setConfirming(paymentId)
    setNotice(null)
    try {
      await api.accounts.confirmPayment(id, paymentId)
      setNotice({ text: t("acc.confirmedNotice"), ok: true })
      calc.reload()
      appeals.reload()
    } catch (e) {
      setNotice({ text: e instanceof Error ? e.message : t("acc.confirmFail"), ok: false })
    }
    setConfirming(null)
  }
  if (calc.loading) return <Loader />
  if (calc.error) return <ErrorBox message={calc.error} />
  if (!calc.data) return null
  const c = calc.data
  const a = c.account
  return (
    <div>
      <Link to="/accounts" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"><FiArrowLeft className="h-4 w-4" />{t("common.backAccounts")}</Link>
      <PageHeader title={t("acc.title", { number: a.number })} subtitle={`${a.resident} \u00b7 ${a.address} \u00b7 ${t("acc.persons", { n: a.persons })} \u00b7 ${t("acc.meter", { meter: a.meter })}`} actions={<Btn onClick={() => navigate(`/appeals/new?account=${a.id}`)}><FiPlusCircle className="h-4 w-4" />{t("acc.newAppeal")}</Btn>} />
      {notice && (
        <div role="status" className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${notice.ok ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
          {notice.ok ? <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" /> : <FiInfo className="mt-0.5 h-4 w-4 shrink-0" />}{notice.text}
        </div>
      )}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card title={t("acc.calcTitle", { period: t("period.nov2026") })} className="lg:col-span-3">
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between"><dt className="text-slate-500">{t("acc.row.volume")}</dt><dd className="font-semibold">{num(c.volume)} \u043c\u00b3</dd></div>
            <div className="flex items-center justify-between"><dt className="text-slate-500">{t("acc.row.tariff")}</dt><dd className="font-semibold">{money(c.tariff)} {t("common.perM3")}</dd></div>
            <div className="flex items-center justify-between"><dt className="text-slate-500">{t("acc.row.accrual")}</dt><dd className="font-semibold">{money(c.accrual)}</dd></div>
            <div className="flex items-center justify-between"><dt className="text-slate-500">{t("acc.row.balance")} {c.previousBalance > 0 ? t("acc.row.debt") : c.previousBalance < 0 ? t("acc.row.overpayMark") : ""}</dt><dd className={`font-semibold ${c.previousBalance > 0 ? "text-rose-600" : c.previousBalance < 0 ? "text-emerald-600" : "text-slate-400"}`}>{money(c.previousBalance)}</dd></div>
            <div className="flex items-center justify-between"><dt className="text-slate-500">{t("acc.row.paid")}</dt><dd className="font-semibold text-emerald-600">\u2212 {money(c.confirmedTotal)}</dd></div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-base"><dt className="font-bold text-slate-900">{c.due < 0 ? t("acc.row.overpay") : t("acc.row.total")}</dt><dd className={`text-xl font-extrabold ${c.due > 0 ? "text-brand-700" : "text-emerald-600"}`}>{money(Math.abs(c.due))}</dd></div>
          </dl>
          {c.pendingTotal > 0 && (
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">{t("acc.pendingNote", { sum: money(c.pendingTotal), rest: money(Math.max(c.dueAfterPending, 0)) })}</p>
          )}
        </Card>
        <Card title={t("acc.explainTitle")} className="lg:col-span-2" action={<div className="flex items-center gap-2"><CopyBtn text={c.explanation.join(" ")} /><Link to={`/print/account/${a.id}`} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"><FiPrinter className="h-4 w-4" />{t("print.calcBtn")}</Link></div>}>
          <ol className="space-y-3 text-sm leading-relaxed text-slate-600">
            {c.explanation.map((line, i) => (
              <li key={i} className="flex gap-3"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">{i + 1}</span>{line}</li>
            ))}
          </ol>
        </Card>
      </div>
      <Card title={t("acc.paymentsTitle")} className="mb-6" action={<Link to={`/appeals/new?account=${a.id}&category=payment`} className="text-sm font-semibold text-brand-700 hover:underline">{t("acc.reportPayment")}</Link>}>
        {a.payments.length === 0 && <Empty title={t("acc.noPayments")} text={t("acc.noPaymentsText")} />}
        {a.payments.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
                  <th className="pb-3 pr-4 font-semibold">{t("acc.col.date")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("acc.col.amount")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("acc.col.method")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("acc.col.status")}</th>
                  <th className="pb-3 pr-4 font-semibold">{t("acc.col.note")}</th>
                  <th className="pb-3 font-semibold">{t("acc.col.action")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {a.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4">{shortDate(p.date)}</td>
                    <td className="py-3 pr-4 font-bold">{money(p.amount)}</td>
                    <td className="py-3 pr-4">{methodText(t, p.method)}</td>
                    <td className="py-3 pr-4"><PaymentBadge status={p.status} /></td>
                    <td className="py-3 pr-4 text-xs text-slate-400">{p.note ?? "\u2014"}</td>
                    <td className="py-3">
                      {p.status === "pending" && (
                        <Btn variant="success" className="px-3 py-1.5 text-xs" disabled={confirming !== null} onClick={() => confirm(p.id)}>
                          {confirming === p.id ? <Spinner className="h-3.5 w-3.5" /> : <FiCheckCircle className="h-3.5 w-3.5" />}{t("acc.confirmBtn")}
                        </Btn>
                      )}
                      {p.status === "confirmed" && <span className="text-xs text-slate-300">{"\u2014"}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Card title={t("acc.appealsTitle")}>
        {appeals.loading && <Loader />}
        {appeals.data && appeals.data.length === 0 && <Empty title={t("acc.noAppeals")} />}
        {appeals.data && appeals.data.length > 0 && (
          <ul className="divide-y divide-slate-100">
            {appeals.data.map((item) => (
              <li key={item.id}>
                <Link to={`/appeals/${item.number}`} className="flex flex-wrap items-center gap-3 py-3 transition hover:bg-slate-50">
                  <span className="font-bold text-brand-700">{"\u2116"} {item.number}</span>
                  <CategoryBadge id={item.category} />
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-500">{item.text}</span>
                  <span className="text-xs text-slate-400">{shortDate(item.createdAt)}</span>
                  <StatusBadge status={item.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}