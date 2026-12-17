import { useState } from "react"
import type { FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { FiArrowLeft, FiSend } from "react-icons/fi"
import { useI18n } from "../i18n"
import { api } from "../services/api"
import { usePageTitle } from "../lib/hooks"
import { Btn, Card, ErrorBox, Field, Spinner, inputCls } from "../components/ui"

export const AccountsNew = () => {
  const { t } = useI18n()
  usePageTitle(t("accnew.title"))
  const navigate = useNavigate()
  const [number, setNumber] = useState("")
  const [resident, setResident] = useState("")
  const [address, setAddress] = useState(t("accnew.addressPrefix"))
  const [persons, setPersons] = useState("3")
  const [meter, setMeter] = useState("")
  const [volume, setVolume] = useState("0")
  const [previousBalance, setPreviousBalance] = useState("0")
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
      const vol = parseFloat(volume.replace(",", ".")) || 0
      const bal = parseFloat(previousBalance.replace(",", ".")) || 0
      await api.accounts.create({
        number: digits,
        resident,
        address,
        persons: parseInt(persons, 10) || 1,
        meter: meter.trim() || "СВ-15 № 000000",
        volume: vol,
        meterPrev: 0,
        meterCurr: vol,
        previousBalance: bal
      })
      navigate("/accounts")
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t("new.err.create"))
      setSaving(false)
    }
  }

  return (
    <div>
      <button type="button" onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-700">
        <FiArrowLeft className="h-4 w-4" />{t("common.backAccounts")}
      </button>
      <h1 className="text-2xl font-extrabold text-slate-900">{t("accnew.title")}</h1>
      <p className="mt-1 text-sm text-slate-500">{t("accnew.subtitle")}</p>
      <form onSubmit={submit} className="mt-6 max-w-3xl space-y-6">
        <Card title={t("accnew.title")}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t("login.number")}><input value={number} onChange={(e) => setNumber(e.target.value)} className={inputCls} inputMode="numeric" placeholder="100009" /></Field>
            <Field label={t("accnew.resident")}><input value={resident} onChange={(e) => setResident(e.target.value)} className={inputCls} placeholder={t("accnew.residentPlaceholder")} /></Field>
            <Field label={t("print.address")}><input value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} placeholder={t("accnew.addressPlaceholder")} /></Field>
            <Field label={t("accnew.persons")}><input value={persons} onChange={(e) => setPersons(e.target.value)} className={inputCls} inputMode="numeric" /></Field>
            <Field label={t("accnew.meter")}><input value={meter} onChange={(e) => setMeter(e.target.value)} className={inputCls} placeholder={t("accnew.meterPlaceholder")} /></Field>
            <Field label={t("accnew.volume")}><input value={volume} onChange={(e) => setVolume(e.target.value)} className={inputCls} inputMode="decimal" /></Field>
            <Field label={t("accnew.balance")}><input value={previousBalance} onChange={(e) => setPreviousBalance(e.target.value)} className={inputCls} inputMode="decimal" /></Field>
          </div>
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