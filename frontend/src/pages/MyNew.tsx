import { useState } from "react"
import type { FormEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { FiInfo, FiSend } from "react-icons/fi"
import { api } from "../services/api"
import { usePageTitle } from "../lib/hooks"
import { useI18n } from "../i18n"
import { Btn, Card, ErrorBox, Field, Spinner, inputCls } from "../components/ui"
import { addBusinessDays, shortDate } from "../lib/format"
import { CATEGORIES, categoryById, detectCategory } from "../services/seed"
import type { Attachment, CategoryId } from "../services/types"
import { PhotoUpload } from "../components/PhotoUpload"

const METHODS = [
  { value: "Приложение банка", key: "pm.app" },
  { value: "Отделение банка", key: "pm.bank" },
  { value: "Платёжный терминал", key: "pm.terminal" },
  { value: "Банковский перевод", key: "pm.transfer" }
]

export const MyNew = () => {
  const { t } = useI18n()
  usePageTitle(t("nav.new"))
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const preCategory = params.get("category")
  const validPre = CATEGORIES.some((c) => c.id === preCategory) ? (preCategory as CategoryId) : null
  const [category, setCategory] = useState<CategoryId>(validPre ?? "charges")
  const [manualCategory, setManualCategory] = useState(validPre !== null)
  const [text, setText] = useState("")
  const [amount, setAmount] = useState("")
  const [payDate, setPayDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [method, setMethod] = useState(METHODS[0].value)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const cat = categoryById(category)
  const deadline = addBusinessDays(new Date(), cat.days)
  const onText = (value: string) => {
    setText(value)
    if (!manualCategory && value.trim().length >= 5) setCategory(detectCategory(value))
  }
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError(null)
    if (text.trim().length < 10) { setFormError(t("new.err.text")); return }
    const parsed = parseFloat(amount.replace(",", "."))
    if (category === "payment" && (!amount || Number.isNaN(parsed) || parsed <= 0)) { setFormError(t("new.err.amount")); return }
    setSaving(true)
    try {
      const created = await api.resident.create({
        category,
        text,
        paymentAmount: category === "payment" ? parsed : undefined,
        paymentDate: category === "payment" ? payDate : undefined,
        paymentMethod: category === "payment" ? method : undefined,
        attachments
      })
      navigate(`/my/appeals/${created.number}`)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t("new.err.create"))
      setSaving(false)
    }
  }
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{t("nav.new")}</h1>
        <p className="mt-1 text-sm text-slate-500">{t("my.newSubtitle")}</p>
      </header>
      <form onSubmit={submit} className="space-y-5">
        <Card title={t("new.appealCard")}>
          <div className="space-y-4">
            <Field label={t("my.textLabel")}>
              <textarea value={text} onChange={(e) => onText(e.target.value)} rows={5} className={inputCls} placeholder={t("new.textPlaceholder")} />
            </Field>
            <Field label={t("appeals.col.category")}>
              <select value={category} onChange={(e) => { setCategory(e.target.value as CategoryId); setManualCategory(true) }} className={inputCls}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{t(`cat.${c.id}`)}</option>)}
              </select>
            </Field>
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
          <Btn type="submit" disabled={saving}>{saving ? <Spinner className="h-4 w-4" /> : <FiSend className="h-4 w-4" />}{t("my.submit")}</Btn>
          <Btn variant="secondary" onClick={() => navigate(-1)}>{t("common.cancel")}</Btn>
        </div>
      </form>
    </div>
  )
}