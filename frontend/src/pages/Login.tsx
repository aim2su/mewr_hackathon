import { useState } from "react"
import type { FormEvent } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { FiDroplet, FiLogIn, FiUser, FiUsers } from "react-icons/fi"
import { api } from "../services/api"
import { usePageTitle } from "../lib/hooks"
import { useI18n } from "../i18n"
import { LangSwitcher } from "../components/Layout"
import { Btn, ErrorBox, Field, Spinner, inputCls } from "../components/ui"

export const Login = () => {
  const { t } = useI18n()
  usePageTitle(t("login.title"))
  const navigate = useNavigate()
  const session = api.auth.session()
  const [number, setNumber] = useState("")
  const [pin, setPin] = useState("")
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  if (session) return <Navigate to={session.role === "staff" ? "/" : "/my"} replace />
  const staff = async () => {
    setBusy("staff")
    setError(null)
    try {
      await api.auth.loginStaff()
      navigate("/")
    } catch (e) {
      setError(e instanceof Error ? e.message : t("common.unknownError"))
      setBusy(null)
    }
  }
  const resident = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    if (!number.trim()) { setError(t("login.err.number")); return }
    if (!pin.trim()) { setError(t("login.err.pin")); return }
    setBusy("resident")
    try {
      await api.auth.loginResident(number, pin)
      navigate("/my")
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.unknownError"))
      setBusy(null)
    }
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-700 via-brand-600 to-cyan-500 px-4 py-8">
      <div className="mx-auto w-full max-w-4xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-white">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur"><FiDroplet className="h-6 w-6" /></span>
            <div>
              <p className="text-lg font-extrabold">{t("org.name")}</p>
              <p className="text-sm text-white/70">{t("app.subtitle")}</p>
            </div>
          </div>
          <div className="rounded-xl bg-white/90 p-1"><LangSwitcher compact /></div>
        </header>
        <div className="mb-6 text-center text-white">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{t("login.title")}</h1>
          <p className="mt-1 text-sm text-white/80">{t("login.subtitle")}</p>
        </div>
        {error && <div className="mb-4"><ErrorBox message={error} /></div>}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><FiUsers className="h-5 w-5" /></span>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">{t("login.staff")}</h2>
                <p className="text-xs text-slate-400">{t("login.staffDesc")}</p>
              </div>
            </div>
            <Btn className="mt-6 w-full" disabled={busy !== null} onClick={staff}>{busy === "staff" ? <Spinner className="h-4 w-4" /> : <FiLogIn className="h-4 w-4" />}{t("login.staffBtn")}</Btn>
          </section>
          <section className="rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600"><FiUser className="h-5 w-5" /></span>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">{t("login.resident")}</h2>
                <p className="text-xs text-slate-400">{t("login.residentDesc")}</p>
              </div>
            </div>
            <form onSubmit={resident} className="mt-4 space-y-3">
              <Field label={t("login.number")}><input value={number} onChange={(e) => setNumber(e.target.value)} className={inputCls} inputMode="numeric" placeholder="100003" /></Field>
              <Field label={t("login.pin")}><input value={pin} onChange={(e) => setPin(e.target.value)} className={inputCls} type="password" inputMode="numeric" placeholder="1234" /></Field>
              <Btn type="submit" className="w-full" disabled={busy !== null}>{busy === "resident" ? <Spinner className="h-4 w-4" /> : <FiLogIn className="h-4 w-4" />}{t("login.residentBtn")}</Btn>
            </form>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">{t("login.hint")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Btn variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => { setNumber("100003"); setPin("1234") }}>{t("login.demo1")}</Btn>
              <Btn variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => { setNumber("100005"); setPin("1234") }}>{t("login.demo2")}</Btn>
            </div>
          </section>
        </div>
        <p className="mt-6 text-center text-xs text-white/70">{t("layout.demoNote")}</p>
      </div>
    </div>
  )
}