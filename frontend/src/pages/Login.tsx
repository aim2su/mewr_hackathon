import { useState } from "react"
import type { FormEvent } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { FiArrowLeft, FiArrowRight, FiChevronRight, FiKey, FiLogIn, FiUser, FiUserPlus, FiUsers, FiX } from "react-icons/fi"
import { api } from "../services/api"
import { usePageTitle } from "../lib/hooks"
import { useI18n } from "../i18n"
import { LangSwitcher } from "../components/Layout"
import { Btn, ErrorBox, Field, Spinner, inputCls } from "../components/ui"

const STAFF_LOGINS = new Set(["admin", "operator"])

export const Login = () => {
  const { t } = useI18n()
  usePageTitle(t("login.title"))
  const navigate = useNavigate()
  const session = api.auth.session()
  if (session && session.role && window.location.pathname === "/login") {
    return <Navigate to={session.role === "resident" ? "/my" : "/"} replace />
  }

  const [mode, setMode] = useState<"login" | "register">("login")
  const [loginVal, setLoginVal] = useState("")
  const [passVal, setPassVal] = useState("")
  const [regName, setRegName] = useState("")
  const [regLogin, setRegLogin] = useState("")
  const [regPass, setRegPass] = useState("")

  const [demoOpen, setDemoOpen] = useState(false)
  const [demoStep, setDemoStep] = useState<"type" | "resident">("type")
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const openDemo = () => {
    setError(null)
    setDemoStep("type")
    setDemoOpen(true)
  }

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    const clean = loginVal.trim()
    if (!clean) { setError(t("login.err.loginRequired")); return }
    if (!passVal.trim()) { setError(t("login.err.passwordRequired")); return }
    setBusy("login")
    try {
      if (STAFF_LOGINS.has(clean.toLowerCase())) {
        await api.auth.loginStaff(clean, passVal)
        navigate("/")
      } else {
        await api.auth.loginResidentAccount(clean, passVal)
        navigate("/my")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.unknownError"))
      setBusy(null)
    }
  }

  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setBusy("register")
    try {
      await api.auth.registerResidentAccount({ name: regName, login: regLogin, password: regPass })
      navigate("/my")
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.unknownError"))
      setBusy(null)
    }
  }

  const demoStaff = async () => {
    setBusy("operator")
    setError(null)
    try {
      await api.auth.loginRole("operator")
      navigate("/")
    } catch (e) {
      setError(e instanceof Error ? e.message : t("common.unknownError"))
      setBusy(null)
    }
  }

  const demoResident = async (accNum: string, keyId: string) => {
    setBusy(keyId)
    setError(null)
    try {
      await api.auth.loginResidentAccount(accNum, "1234")
      navigate("/my")
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.unknownError"))
      setBusy(null)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-brand-700 via-brand-600 to-cyan-500 px-4 py-5 sm:py-8">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5 text-white">
          <img src="/logo.png" alt={t("org.name")} className="h-10 w-10 shrink-0 rounded-xl bg-white object-contain sm:h-11 sm:w-11" />
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold sm:text-base">{t("org.name")}</p>
            <p className="truncate text-xs text-white/75">{t("app.subtitle")}</p>
          </div>
        </div>
        <div className="shrink-0">
          <LangSwitcher compact />
        </div>
      </header>

      <main className="mx-auto my-auto w-full max-w-md py-6">
        <div className="rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
          <div className="text-center">
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              {mode === "login" ? t("login.title") : t("login.registerTitle")}
            </h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              {mode === "login" ? t("login.loginSubtitle") : t("login.registerSubtitle")}
            </p>
          </div>

          {error && <div className="mt-4"><ErrorBox message={error} /></div>}

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
              <Field label={t("login.loginOrAccount")}>
                <input
                  value={loginVal}
                  onChange={(e) => setLoginVal(e.target.value)}
                  className={inputCls}
                  placeholder="100003 / operator"
                  autoComplete="username"
                />
              </Field>
              <Field label={t("login.passwordOrPin")}>
                <input
                  value={passVal}
                  onChange={(e) => setPassVal(e.target.value)}
                  className={inputCls}
                  type="password"
                  placeholder="1234"
                  autoComplete="current-password"
                />
              </Field>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Btn type="submit" className="w-full" disabled={busy !== null}>
                  {busy === "login" ? <Spinner className="h-4 w-4" /> : <FiLogIn className="h-4 w-4" />}
                  {t("login.signIn")}
                </Btn>
                <Btn
                  type="button"
                  variant="secondary"
                  className="w-full"
                  disabled={busy !== null}
                  onClick={() => { setMode("register"); setError(null) }}
                >
                  <FiUserPlus className="h-4 w-4" />
                  {t("login.signUp")}
                </Btn>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
              <Field label={t("login.fullName")}>
                <input
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className={inputCls}
                  placeholder={t("login.namePlaceholder")}
                />
              </Field>
              <Field label={t("login.loginField")}>
                <input
                  value={regLogin}
                  onChange={(e) => setRegLogin(e.target.value)}
                  className={inputCls}
                  placeholder="rustam2026"
                  autoComplete="username"
                />
              </Field>
              <Field label={t("login.passwordField")}>
                <input
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  className={inputCls}
                  type="password"
                  placeholder={t("login.passMinPlaceholder")}
                  autoComplete="new-password"
                />
              </Field>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Btn type="submit" className="w-full" disabled={busy !== null}>
                  {busy === "register" ? <Spinner className="h-4 w-4" /> : <FiUserPlus className="h-4 w-4" />}
                  {t("login.create")}
                </Btn>
                <Btn
                  type="button"
                  variant="secondary"
                  className="w-full"
                  disabled={busy !== null}
                  onClick={() => { setMode("login"); setError(null) }}
                >
                  <FiArrowLeft className="h-4 w-4" />
                  {t("login.toLogin")}
                </Btn>
              </div>
            </form>
          )}

          <div className="mt-5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={openDemo}
              disabled={busy !== null}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50/70 px-4 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-100/80 disabled:opacity-60"
            >
              <FiKey className="h-4 w-4" />
              {t("login.demoMode")}
            </button>
          </div>
        </div>
      </main>

      {demoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                {demoStep === "resident" && (
                  <button
                    type="button"
                    onClick={() => { setDemoStep("type"); setError(null) }}
                    className="rounded-xl border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                    aria-label={t("common.back")}
                  >
                    <FiArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                    {demoStep === "type" ? t("login.demoEyebrow") : t("login.demoEyebrowAccount")}
                  </p>
                  <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
                    {demoStep === "type" ? t("login.demoWho") : t("login.demoChooseAccount")}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDemoOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label={t("common.close")}
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            {demoStep === "type" ? (
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDemoStep("resident")}
                  className="group flex flex-col justify-between rounded-2xl border-2 border-slate-200 p-5 text-left transition hover:border-cyan-500 hover:bg-cyan-50/40"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 transition group-hover:bg-cyan-500 group-hover:text-white">
                    <FiUser className="h-5 w-5" />
                  </span>
                  <div className="mt-4">
                    <p className="flex items-center justify-between text-base font-extrabold text-slate-900">
                      {t("login.demoConsumer")}
                      <FiChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-cyan-600" />
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {t("login.demoConsumerDesc")}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={demoStaff}
                  className="group flex flex-col justify-between rounded-2xl border-2 border-slate-200 p-5 text-left transition hover:border-brand-600 hover:bg-brand-50/40 disabled:opacity-60"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                    <FiUsers className="h-5 w-5" />
                  </span>
                  <div className="mt-4">
                    <p className="flex items-center justify-between text-base font-extrabold text-slate-900">
                      {t("login.demoStaff")}
                      {busy === "operator" ? <Spinner className="h-4 w-4 text-brand-600" /> : <FiArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {t("login.demoStaffDesc")}
                    </p>
                  </div>
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => demoResident("100003", "demo-100003")}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-200 p-4 text-left transition hover:border-cyan-500 hover:bg-cyan-50/40 disabled:opacity-60"
                >
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{t("login.demoAccount100003")}</p>
                    <p className="text-xs text-slate-500">{t("login.demoAccount100003Desc")}</p>
                  </div>
                  {busy === "demo-100003" ? <Spinner className="h-4 w-4 text-cyan-600" /> : <FiArrowRight className="h-4 w-4 text-cyan-600" />}
                </button>

                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => demoResident("100005", "demo-100005")}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-200 p-4 text-left transition hover:border-cyan-500 hover:bg-cyan-50/40 disabled:opacity-60"
                >
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{t("login.demoAccount100005")}</p>
                    <p className="text-xs text-slate-500">{t("login.demoAccount100005Desc")}</p>
                  </div>
                  {busy === "demo-100005" ? <Spinner className="h-4 w-4 text-cyan-600" /> : <FiArrowRight className="h-4 w-4 text-cyan-600" />}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}