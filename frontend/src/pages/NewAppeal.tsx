import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { FiInfo, FiSearch, FiSend, FiX } from "react-icons/fi"
import { api } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { useI18n } from "../i18n"
import { Btn, Card, ErrorBox, Field, Loader, PageHeader, Spinner, inputCls } from "../components/ui"
import { addBusinessDays, shortDate } from "../lib/format"
import { CATEGORIES, categoryById, detectCategory } from "../services/seed"
import type { Account, Attachment, CategoryId } from "../services/types"
import { PhotoUpload } from "../components/PhotoUpload"

const CHANNELS = [
  { value: "\u0422\u0435\u043b\u0435\u0444\u043e\u043d", key: "channel.phone" },
  { value: "\u041b\u0438\u0447\u043d\u044b\u0439 \u043f\u0440\u0438\u0451\u043c", key: "channel.visit" },
  { value: "\u0421\u0430\u0439\u0442", key: "channel.site" },
  { value: "\u041f\u0438\u0441\u044c\u043c\u043e", key: "channel.letter" }
]
const METHODS = [
  { value: "\u041f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u0435 \u0431\u0430\u043d\u043a\u0430", key: "pm.app" },
  { value: "\u041e\u0442\u0434\u0435\u043b\u0435\u043d\u0438\u0435 \u0431\u0430\u043d\u043a\u0430", key: "pm.bank" },
  { value: "\u041f\u043b\u0430\u0442\u0451\u0436\u043d\u044b\u0439 \u0442\u0435\u0440\u043c\u0438\u043d\u0430\u043b", key: "pm.terminal" },
  { value: "\u0411\u0430\u043d\u043a\u043e\u0432\u0441\u043a\u0438\u0439 \u043f\u0435\u0440\u0435\u0432\u043e\u0434", key: "pm.transfer" }
]

export const NewAppeal = () => {
  const { t } = useI18n()
  usePageTitle(t("nav.new"))
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const preId = params.get("account")
  const preCategory = params.get("category")
  const validPre = CATEGORIES.some((c) => c.id === preCategory) ? (preCategory as CategoryId) : null
  const [account, setAccount] = useState<Account | null>(null)
  const [accountQuery, setAccountQuery] = useState("")
  const [category, setCategory] = useState<CategoryId>(validPre ?? "charges")
  const [manualCategory, setManualCategory] = useState(validPre !== null)
  const [text, setText] = useState("")
  const [channel, setChannel] = useState(CHANNELS[0].value)
  const [amount, setAmount] = useState("")
  const [payDate, setPayDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [method, setMethod] = useState(METHODS[0].value)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const found = useAsync(() => api.accounts.list(accountQuery), [accountQuery])
  useEffect(() => {
    if (preId) api.accounts.get(preId).then(setAccount).catch(() => undefined)
  }, [preId])
  const cat = categoryById(category)
  const deadline = addBusinessDays(new Date(), cat.days)
  const onText = (value: string) => {
    setText(value)
    if (!manualCategory && value.trim().length >= 5) setCategory(detectCategory(value))
  }
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError(null)
    if (!account) { setFormError(t("new.err.account")); return }
    if (text.trim().length < 10) { setFormError(t("new.err.text")); return }
    const parsed = parseFloat(amount.replace(",", "."))
    if (category === "payment" && (!amount || Number.isNaN(parsed) || parsed <= 0)) { setFormError(t("new.err.amount")); return }
    setSaving(true)
    try {
      const created = await api.appeals.create({
        accountId: account.id,
        category,
        text,
        channel,
        paymentAmount: category === "payment" ? parsed : undefined,
        paymentDate: category === "payment" ? payDate : undefined,
        paymentMethod: category === "payment" ? method : undefined,
        attachments
      })
      navigate(`/appeals/${created.number}`)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t("new.err.create"))
      setSaving(false)
    }
  }
  return (
    <div>
      <PageHeader title={t("nav.new")} subtitle={t("new.subtitle")} />
      <form onSubmit={submit} className="space-y-6">
        <Card title={t("accounts.title")}>
          {account && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3">
              <div>
                <p className="font-bold text-slate-900">{t("new.selectedLine", { number: account.number, resident: account.resident })}</p>
                <p className="text-sm text-slate-500">{account.address}</p>
              </div>
              <Btn variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => { setAccount(null); setAccountQuery("") }}><FiX className="h-3.5 w-3.5" />{t("new.change")}</Btn>
            </div>
          )}
          {!account && (
            <div>
              <div className="relative">
                <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input value={accountQuery} onChange={(e) => setAccountQuery(e.target.value)} className={`${inputCls} pl-10`} placeholder={t("new.searchPlaceholder")} aria-label={t("new.searchPlaceholder")} />
              </div>
              {accountQuery.trim().length > 0 && (
                <div className="mt-3">
                  {found.loading && <Loader text={t("common.searching")} />}
                  {found.data && found.data.length === 0 && <p className="text-sm text-slate-400">{t("new.notFound")}</p>}
                  {found.data && found.data.length > 0 && (
                    <ul className="max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                      {found.data.map((a) => (
                        <li key={a.id}>
                          <Btn variant="ghost" className="w-full justify-start gap-3 rounded-none px-4 py-3 text-left font-normal" onClick={() => { setAccount(a); setAccountQuery(a.number) }}>
                            <span className="font-bold text-brand-700">{a.number}</span>
                            <span className="text-slate-600">{a.resident}</span>
                            <span className="text-xs text-slate-400">{a.address}</span>
                          </Btn>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </Card>
        <Card title={t("new.appealCard")}>
          <div className="space-y-4">
            <Field label={t("new.textLabel")}>
              <textarea value={text} onChange={(e) => onText(e.target.value)} rows={5} className={inputCls} placeholder={t("new.textPlaceholder")} />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t("appeals.col.category")}>
                <select value={category} onChange={(e) => { setCategory(e.target.value as CategoryId); setManualCategory(true) }} className={inputCls}>
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{t(`cat.${c.id}`)}</option>)}
                </select>
              </Field>
              <Field label={t("new.channelLabel")}>
                <select value={channel} onChange={(e) => setChannel(e.target.value)} className={inputCls}>
                  {CHANNELS.map((c) => <option key={c.value} value={c.value}>{t(c.key)}</option>)}
                </select>
              </Field>
            </div>
            <p className="flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"><FiInfo className="mt-0.5 h-4 w-4 shrink-0" />{t("new.routeInfo", { dept: t(`dept.${cat.departmentId}`), days: cat.days, date: shortDate(deadline.toISOString()) })}</p>
          </div>
        </Card>
        {category === "payment" && (
          <Card title={t("new.paymentCard")}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label={t("new.amountLabel")}><input value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} inputMode="decimal" placeholder="23,00" /></Field>
              <Field label={t("new.dateLabel")}><input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} className={inputCls} /></Field>
              <Field label={t("new.methodLabel")}><select value={method} onChange={(e) => setMethod(e.target.value)} className={inputCls}>{METHODS.map((m) => <option key={m.value} value={m.value}>{t(m.key)}</option>)}</select></Field>
            </div>
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">{t("new.paymentNote")}</p>
          </Card>
        )}
        <Card title={t("att.title")}>
          <PhotoUpload value={attachments} onChange={setAttachments} />
        </Card>
        {formError && <ErrorBox message={formError} />}
        <div className="flex flex-wrap items-center gap-3">
          <Btn type="submit" disabled={saving}>{saving ? <Spinner className="h-4 w-4" /> : <FiSend className="h-4 w-4" />}{t("acc.newAppeal")}</Btn>
          <Btn variant="secondary" onClick={() => navigate(-1)}>{t("common.cancel")}</Btn>
        </div>
      </form>
    </div>
  )
}