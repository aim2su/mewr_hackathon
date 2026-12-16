import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router-dom"
import { FiArrowRight, FiCreditCard, FiLink, FiPlusCircle, FiPrinter } from "react-icons/fi"
import { api } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { methodText, useI18n } from "../i18n"
import { Btn, Card, CategoryBadge, CopyBtn, ErrorBox, Field, Loader, PaymentBadge, StatusBadge, inputCls } from "../components/ui"
import { money, num, shortDate } from "../lib/format"
export const MyHome = () => {
  const { t } = useI18n()
  usePageTitle(t("my.title"))
  const [reloadKey, setReloadKey] = useState(0)
  const [linkNum, setLinkNum] = useState("100003")
  const [newAddr, setNewAddr] = useState("")
  const [newPersons, setNewPersons] = useState("3")
  const [newVol, setNewVol] = useState("8")
  const [actionBusy, setActionBusy] = useState(false)
  const [actionErr, setActionErr] = useState<string | null>(null)
  const { data, loading, error } = useAsync(() => api.resident.overview(), [reloadKey])
  if (loading) return <Loader />
  if (error) return <ErrorBox message={error} />
  if (!data) return null
  const handleLink = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setActionErr(null); setActionBusy(true); try { await api.resident.linkAccount(linkNum); setReloadKey((k) => k + 1) } catch (err) { setActionErr(err instanceof Error ? err.message : t("common.unknownError")) } finally { setActionBusy(false) } }
  const handleOpenNew = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setActionErr(null); setActionBusy(true); try { await api.resident.openNewAccount({ address: newAddr, persons: Number(newPersons) || 3, volume: Number(newVol) || 8 }); setReloadKey((k) => k + 1) } catch (err) { setActionErr(err instanceof Error ? err.message : t("common.unknownError")) } finally { setActionBusy(false) } }
  if (data.needsAccount) {
    return (
      <div className="space-y-5">
        <header><h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{t("my.greeting", { name: data.session.name })}</h1><p className="mt-1 text-sm text-slate-500">Аккаунт создан · роль: resident. Привяжите существующий лицевой счёт или откройте новый расчётный счёт.</p></header>
        {actionErr && <ErrorBox message={actionErr} />}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Card title="Привязать лицевой счёт"><form onSubmit={handleLink} className="space-y-3"><Field label="Номер лицевого счёта"><input value={linkNum} onChange={(e) => setLinkNum(e.target.value)} className={inputCls} placeholder="100003" /></Field><div className="flex flex-wrap gap-2">{data.availableAccounts.slice(0, 4).map((acc) => (<button key={acc.id} type="button" onClick={() => setLinkNum(acc.number)} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50">{acc.number}</button>))}</div><Btn type="submit" className="w-full" disabled={actionBusy}><FiLink className="h-4 w-4" />Привязать счёт</Btn></form></Card>
          <Card title="Открыть новый расчётный счёт"><form onSubmit={handleOpenNew} className="space-y-3"><Field label="Адрес"><input value={newAddr} onChange={(e) => setNewAddr(e.target.value)} className={inputCls} placeholder="ул. Рудаки, д. 25, кв. 10" /></Field><div className="grid grid-cols-2 gap-3"><Field label="Проживающих"><input value={newPersons} onChange={(e) => setNewPersons(e.target.value)} className={inputCls} type="number" min="1" /></Field><Field label="Объём м³"><input value={newVol} onChange={(e) => setNewVol(e.target.value)} className={inputCls} type="number" min="0" step="0.1" /></Field></div><Btn type="submit" className="w-full" disabled={actionBusy}><FiPlusCircle className="h-4 w-4" />Открыть счёт</Btn></form></Card>
        </div>
      </div>
    )
  }
  const { account, calculation: c, appeals } = data
  return (
    <div className="space-y-5">
      <header><h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{t("my.greeting", { name: account.resident })}</h1><p className="mt-1 text-sm text-slate-500">{account.address} В· {t("acc.meter", { meter: account.meter })}</p></header>
      <section className="rounded-2xl bg-gradient-to-br from-brand-600 to-cyan-500 p-5 text-white shadow-lg">
        <p className="text-sm font-semibold text-white/80">{t("acc.calcTitle", { period: t("period.nov2026") })}</p>
        <p className="mt-2 text-3xl font-extrabold sm:text-4xl">{money(Math.max(c.due, 0))}</p>
        <p className="mt-1 text-sm text-white/85">{c.due > 0 ? t("accounts.col.due") : c.due < 0 ? `${t("acc.row.overpay")}: ${money(-c.due)}` : t("my.dueZero")}</p>
        {c.pendingTotal > 0 && <p className="mt-3 rounded-xl bg-white/15 px-3 py-2 text-xs leading-relaxed">{t("acc.pendingNote", { sum: money(c.pendingTotal), rest: money(Math.max(c.dueAfterPending, 0)) })}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/my/new" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-brand-700 transition hover:bg-brand-50"><FiPlusCircle className="h-4 w-4" />{t("nav.new")}</Link>
          <Link to={`/print/account/${account.id}`} className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"><FiPrinter className="h-4 w-4" />{t("print.calcBtn")}</Link>
        </div>
      </section>
      <Card title={t("acc.calcTitle", { period: t("period.nov2026") })}>
        <dl className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">{t("acc.row.volume")}</dt><dd className="font-semibold">{num(c.volume)} m3</dd></div>
          <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">{t("acc.row.tariff")}</dt><dd className="font-semibold">{money(c.tariff)} {t("common.perM3")}</dd></div>
          <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">{t("acc.row.accrual")}</dt><dd className="font-semibold">{money(c.accrual)}</dd></div>
          <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">{t("acc.row.balance")}</dt><dd className={`font-semibold ${c.previousBalance > 0 ? "text-rose-600" : c.previousBalance < 0 ? "text-emerald-600" : "text-slate-400"}`}>{money(c.previousBalance)}</dd></div>
          <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">{t("acc.row.paid")}</dt><dd className="font-semibold text-emerald-600">- {money(c.confirmedTotal)}</dd></div>
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3"><dt className="font-bold">{c.due < 0 ? t("acc.row.overpay") : t("acc.row.total")}</dt><dd className={`text-lg font-extrabold ${c.due > 0 ? "text-brand-700" : "text-emerald-600"}`}>{money(Math.abs(c.due))}</dd></div>
        </dl>
      </Card>
      <Card title={t("acc.explainTitle")} action={<CopyBtn text={c.explanation.join(" ")} />}><ol className="space-y-2.5 text-sm leading-relaxed text-slate-600">{c.explanation.map((line, i) => <li key={i} className="flex gap-3"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">{i + 1}</span>{line}</li>)}</ol></Card>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><p className="flex items-start gap-2 text-sm text-amber-800"><FiCreditCard className="mt-0.5 h-4 w-4 shrink-0" />{t("my.payHint")}</p><Link to="/my/new?category=payment" className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-amber-800 underline-offset-2 hover:underline">{t("acc.reportPayment")}<FiArrowRight className="h-4 w-4" /></Link></section>
      <Card title={t("acc.paymentsTitle")}>{account.payments.length === 0 ? <p className="py-4 text-center text-sm text-slate-400">{t("acc.noPayments")}</p> : <ul className="divide-y divide-slate-100">{account.payments.map((p) => (<li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-sm"><span className="font-bold text-slate-900">{money(p.amount)}</span><span className="text-slate-400">{shortDate(p.date)}</span><span className="min-w-0 flex-1 truncate text-slate-500">{methodText(t, p.method)}</span><PaymentBadge status={p.status} /></li>))}</ul>}</Card>
      <Card title={t("my.appeals")} action={<Link to="/my/appeals" className="text-sm font-semibold text-brand-700 hover:underline">{t("common.allAppeals")}</Link>}>{appeals.length === 0 ? <p className="py-4 text-center text-sm text-slate-400">{t("acc.noAppeals")}</p> : <ul className="divide-y divide-slate-100">{appeals.slice(0, 3).map((a) => (<li key={a.id}><Link to={`/my/appeals/${a.number}`} className="flex flex-wrap items-center gap-2 py-3 transition hover:bg-slate-50"><span className="font-bold text-brand-700">в„– {a.number}</span><CategoryBadge id={a.category} /><span className="text-xs text-slate-400">{shortDate(a.createdAt)}</span><span className="ml-auto"><StatusBadge status={a.status} /></span></Link></li>))}</ul>}</Card>
      <p className="text-center text-xs text-slate-400">{t("my.demoNote")}</p>
    </div>
  )
}