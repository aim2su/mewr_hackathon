import { useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { FiArrowLeft, FiMapPin, FiSend } from "react-icons/fi"
import { api } from "../services/api"
import { usePageTitle } from "../lib/hooks"
import { useI18n } from "../i18n"
import { Btn, Card, ErrorBox, Field, PageHeader, Spinner, inputCls } from "../components/ui"

export const AccountsNew = () => {
  const { t } = useI18n()
  usePageTitle(t("accnew.title"))
  const navigate = useNavigate()
  const [number, setNumber] = useState("")
  const [resident, setResident] = useState("")
  const [address, setAddress] = useState("г. Душанбе, ")
  const [persons, setPersons] = useState("3")
  const [meter, setMeter] = useState("")
  const [volume, setVolume] = useState("0")
  const [balance, setBalance] = useState("0")
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError(null)
    const digits = number.replace(/\D/g, "")
    if (digits.length < 4) { setFormError(t("accnew.err.number")); return }
    if (resident.trim().length < 3) { setFormError(t("accnew.err.resident")); return }
    if (address.trim().length < 5) { setFormError(t("accnew.err.address")); return }
    setSaving(true)
    try {
      const created = await api.accounts.create({
        number: digits,
        resident,
        address,
        persons: parseInt(persons, 10) || 1,
        meter: meter.trim() || "СВ-15 № 000000",
        volume: parseFloat(volume.replace(",", ".")) || 0,
        previousBalance: parseFloat(balance.replace(",", ".")) || 0
      })
      navigate(`/accounts/${created.id}`)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t("new.err.create"))
      setSaving(false)
    }
  }
  return (
    <div>
      <Link to="/accounts" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700"><FiArrowLeft className="h-4 w-4" />{t("common.backAccounts")}</Link>
      <PageHeader title={t("accnew.title")} subtitle={t("accnew.subtitle")} />
      <form onSubmit={submit} className="max-w-3xl space-y-6">
        <Card title={t("accnew.title")}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t("login.number")}><input value={number} onChange={(e) => setNumber(e.target.value)} className={inputCls} inputMode="numeric" placeholder="100009" /></Field>
            <Field label={t("accnew.resident")}><input value={resident} onChange={(e) => setResident(e.target.value)} className={inputCls} placeholder="Каримова Нигина Бахтиёровна" /></Field>
            <Field label={t("print.address")}><input value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} placeholder="г. Душанбе, ул. Айни, д. 5, кв. 9" /></Field>
            <Field label={t("accnew.persons")}><input value={persons} onChange={(e) => setPersons(e.target.value)} className={inputCls} inputMode="numeric" /></Field>
            <Field label={t("accnew.meter")}><input value={meter} onChange={(e) => setMeter(e.target.value)} className={inputCls} placeholder="СВ-15 № 077001" /></Field>
            <Field label={t("accnew.volume")}><input value={volume} onChange={(e) => setVolume(e.target.value)} className={inputCls} inputMode="decimal" /></Field>
            <Field label={t("accnew.balance")}><input value={balance} onChange={(e) => setBalance(e.target.value)} className={inputCls} inputMode="decimal" /></Field>
          </div>
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"><FiMapPin className="mt-0.5 h-4 w-4 shrink-0" />{t("accnew.subtitle")}</p>
        </Card>
        {formError && <ErrorBox message={formError} />}
        <div className="flex flex-wrap gap-3">
          <Btn type="submit" disabled={saving}>{saving ? <Spinner className="h-4 w-4" /> : <FiSend className="h-4 w-4" />}{t("accnew.submit")}</Btn>
          <Btn variant="secondary" onClick={() => navigate(-1)}>{t("common.cancel")}</Btn>
        </div>
      </form>
    </div>
  )
}