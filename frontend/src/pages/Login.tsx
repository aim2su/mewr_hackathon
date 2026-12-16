import { useState } from "react"
import type { FormEvent } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { FiKey, FiLogIn, FiShield, FiUser, FiUserPlus, FiUsers, FiX } from "react-icons/fi"
import { api } from "../services/api"
import { usePageTitle } from "../lib/hooks"
import { useI18n } from "../i18n"
import { LangSwitcher } from "../components/Layout"
import { Btn, ErrorBox, Field, Spinner, inputCls } from "../components/ui"
import { ROLE_DEPT } from "../services/seed"
import type { Role } from "../services/types"

const STAFF_ROLES: Role[] = ["superadmin", "operator", "dept-abon", "dept-pay", "dept-tech", "dept-kipia", "dept-emg", "dept-legal"]

export const Login = () => {
  const { t } = useI18n()
  usePageTitle(t("login.title"))
  const navigate = useNavigate()
  const session = api.auth.session()
  if (session && session.role && window.location.pathname === "/login") {
    return <Navigate to={session.role === "resident" ? "/my" : "/"} replace />
  }
  const [demoOpen, setDemoOpen] = useState(false)
  const [resMode, setResMode] = useState<"login" | "register">("login")
  const [staffLogin, setStaffLogin] = useState("")
  const [staffPass, setStaffPass] = useState("")
  const [resLogin, setResLogin] = useState("")
  const [resSecret, setResSecret] = useState("")
  const [regName, setRegName] = useState("")
  const [regLogin, setRegLogin] = useState("")
  const [regPass, setRegPass] = useState("")
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const roleLabel = (role: Role): string => {
    if (role === "superadmin") return t("role.superadmin")
    if (role === "operator") return t("role.operator")
    const dept = ROLE_DEPT[role]
    return dept ? t(`dept.${dept}`) : role
  }

  const demoStaff = async (role: Role) => { setBusy(role); setError(null); try { await api.auth.loginRole(role); navigate("/") } catch (e) { setError(e instanceof Error ? e.message : t("common.unknownError")); setBusy(null) } }
  const submitStaff = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setError(null); setBusy("staff"); try { await api.auth.loginStaff(staffLogin, staffPass); navigate("/") } catch (err) { setError(err instanceof Error ? err.message : t("common.unknownError")); setBusy(null) } }
  const submitResident = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setError(null); if (!resLogin.trim()) { setError(t("login.err.number")); return } if (!resSecret.trim()) { setError(t("login.err.pin")); return } setBusy("resident"); try { await api.auth.loginResidentAccount(resLogin, resSecret); navigate("/my") } catch (err) { setError(err instanceof Error ? err.message : t("common.unknownError")); setBusy(null) } }
  const submitRegister = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setError(null); setBusy("register"); try { await api.auth.registerResidentAccount({ name: regName, login: regLogin, password: regPass }); navigate("/my") } catch (err) { setError(err instanceof Error ? err.message : t("common.unknownError")); setBusy(null) } }
  const demoResident = async (accNum: string, keyId: string) => { setBusy(keyId); setError(null); try { await api.auth.loginResidentAccount(accNum, "1234"); navigate("/my") } catch (err) { setError(err instanceof Error ? err.message : t("common.unknownError")); setBusy(null) } }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-700 via-brand-600 to-cyan-500 px-4 py-8">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-white">
            <img src="/logo.png" alt={t("org.name")} className="h-12 w-12 rounded-2xl bg-white object-contain" />
            <div><p className="text-lg font-extrabold">{t("org.name")}</p><p className="text-sm text-white/70">{t("app.subtitle")}</p></div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setDemoOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-brand-700 shadow-sm transition hover:bg-brand-50"><FiKey className="h-3.5 w-3.5" />{"\u0414\u0435\u043c\u043e-\u0432\u0445\u043e\u0434"}</button>
            <div className="rounded-xl bg-white/90 p-1"><LangSwitcher compact /></div>
          </div>
        </header>

        <div className="mb-6 text-center text-white">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{t("login.title")}</h1>
          <p className="mt-1 text-sm text-white/80">{t("login.subtitle")}</p>
        </div>

        {error && <div className="mb-4"><ErrorBox message={error} /></div>}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <section className="rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><FiUsers className="h-5 w-5" /></span><div><h2 className="text-lg font-extrabold text-slate-900">{t("login.staff")}</h2><p className="text-xs text-slate-400">{t("role.choose")}</p></div></div>
            <form onSubmit={submitStaff} className="mt-4 space-y-3">
              <Field label={"\u041b\u043e\u0433\u0438\u043d"}><input value={staffLogin} onChange={(e) => setStaffLogin(e.target.value)} className={inputCls} placeholder="operator / admin" autoComplete="username" /></Field>
              <Field label={"\u041f\u0430\u0440\u043e\u043b\u044c"}><input value={staffPass} onChange={(e) => setStaffPass(e.target.value)} className={inputCls} type="password" placeholder="123" autoComplete="current-password" /></Field>
              <Btn type="submit" className="w-full" disabled={busy !== null}>{busy === "staff" ? <Spinner className="h-4 w-4" /> : <FiLogIn className="h-4 w-4" />}{t("login.residentBtn")}</Btn>
            </form>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">{resMode === "login" ? <FiUser className="h-5 w-5" /> : <FiUserPlus className="h-5 w-5" />}</span><div><h2 className="text-lg font-extrabold text-slate-900">{t("login.resident")}</h2><p className="text-xs text-slate-400">{t("login.residentDesc")}</p></div></div>
              <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                <button type="button" onClick={() => { setResMode("login"); setError(null) }} className={`rounded-lg px-2.5 py-1 transition ${resMode === "login" ? "bg-white text-brand-700 shadow-sm" : "text-slate-500"}`}>{t("login.residentBtn")}</button>
                <button type="button" onClick={() => { setResMode("register"); setError(null) }} className={`rounded-lg px-2.5 py-1 transition ${resMode === "register" ? "bg-white text-brand-700 shadow-sm" : "text-slate-500"}`}>{t("accnew.submit")}</button>
              </div>
            </div>
            {resMode === "login" ? (
              <form onSubmit={submitResident} className="mt-4 space-y-3">
                <Field label={"\u041b\u043e\u0433\u0438\u043d \u0438\u043b\u0438 \u043b\u0438\u0446\u0435\u0432\u043e\u0439 \u0441\u0447\u0451\u0442"}><input value={resLogin} onChange={(e) => setResLogin(e.target.value)} className={inputCls} placeholder="100003" /></Field>
                <Field label={"\u041f\u0430\u0440\u043e\u043b\u044c \u0438\u043b\u0438 PIN"}><input value={resSecret} onChange={(e) => setResSecret(e.target.value)} className={inputCls} type="password" placeholder="1234" /></Field>
                <Btn type="submit" className="w-full" disabled={busy !== null}>{busy === "resident" ? <Spinner className="h-4 w-4" /> : <FiLogIn className="h-4 w-4" />}{t("login.residentBtn")}</Btn>
              </form>
            ) : (
              <form onSubmit={submitRegister} className="mt-4 space-y-3">
                <Field label={"\u0424\u0418\u041e \u043f\u043e\u0442\u0440\u0435\u0431\u0438\u0442\u0435\u043b\u044f"}><input value={regName} onChange={(e) => setRegName(e.target.value)} className={inputCls} placeholder="\u0410\u043b\u0438\u0435\u0432 \u0420\u0443\u0441\u0442\u0430\u043c" /></Field>
                <Field label={"\u041b\u043e\u0433\u0438\u043d"}><input value={regLogin} onChange={(e) => setRegLogin(e.target.value)} className={inputCls} placeholder="rustam2026" /></Field>
                <Field label={"\u041f\u0430\u0440\u043e\u043b\u044c"}><input value={regPass} onChange={(e) => setRegPass(e.target.value)} className={inputCls} type="password" placeholder="\u043c\u0438\u043d\u0438\u043c\u0443\u043c 4 \u0441\u0438\u043c\u0432\u043e\u043b\u0430" /></Field>
                <Btn type="submit" className="w-full" disabled={busy !== null}>{busy === "register" ? <Spinner className="h-4 w-4" /> : <FiUserPlus className="h-4 w-4" />}{"\u0421\u043e\u0437\u0434\u0430\u0442\u044c \u0430\u043a\u043a\u0430\u0443\u043d\u0442 [resident]"}</Btn>
              </form>
            )}
          </section>
        </div>

        {demoOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5"><FiKey className="h-5 w-5 text-brand-600" /><h2 className="text-lg font-extrabold text-slate-900">{"\u0412\u044b\u0431\u043e\u0440 \u0440\u043e\u043b\u0438 \u0434\u043b\u044f \u0434\u0435\u043c\u043e-\u0432\u0445\u043e\u0434\u0430"}</h2></div>
                <button type="button" onClick={() => setDemoOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close"><FiX className="h-5 w-5" /></button>
              </div>
              <div className="mt-4 space-y-4">
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-400"><FiShield className="h-3.5 w-3.5" />{"\u041f\u043e\u0442\u0440\u0435\u0431\u0438\u0442\u0435\u043b\u0438 [resident]"}</p>
                  <div className="flex flex-wrap gap-2">
                    <Btn variant="secondary" className="px-3 py-2 text-xs" disabled={busy !== null} onClick={() => demoResident("100003", "demo-100003")}>{busy === "demo-100003" ? <Spinner className="h-3.5 w-3.5" /> : null}100003 [resident]</Btn>
                    <Btn variant="secondary" className="px-3 py-2 text-xs" disabled={busy !== null} onClick={() => demoResident("100005", "demo-100005")}>{busy === "demo-100005" ? <Spinner className="h-3.5 w-3.5" /> : null}100005 [resident]</Btn>
                  </div>
                </div>
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-400"><FiUsers className="h-3.5 w-3.5" />{"\u0421\u043e\u0442\u0440\u0443\u0434\u043d\u0438\u043a\u0438"}</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {STAFF_ROLES.map((role) => (
                      <Btn key={role} className="w-full justify-between px-3 py-2 text-xs" variant={role === "superadmin" ? "primary" : "secondary"} disabled={busy !== null} onClick={() => demoStaff(role)}>
                        <span className="truncate text-left">{roleLabel(role)} [{role}]</span>
                        {busy === role ? <Spinner className="h-3.5 w-3.5 shrink-0" /> : <FiLogIn className="h-3.5 w-3.5 shrink-0" />}
                      </Btn>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}