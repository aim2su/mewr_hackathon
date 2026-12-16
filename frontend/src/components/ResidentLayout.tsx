import { Link, NavLink, Outlet, useNavigate } from "react-router-dom"
import { FiHome, FiLogOut, FiMessageSquare, FiPlusCircle } from "react-icons/fi"
import { api } from "../services/api"
import { useI18n } from "../i18n"
import { LangSwitcher } from "./Layout"

const tabs = [
  { to: "/my", key: "my.nav.home", icon: FiHome, end: true },
  { to: "/my/appeals", key: "my.appeals", icon: FiMessageSquare, end: true },
  { to: "/my/new", key: "nav.new", icon: FiPlusCircle, end: false }
]

export const ResidentLayout = () => {
  const { t } = useI18n()
  const navigate = useNavigate()
  const session = api.auth.session()
  const logout = () => { api.auth.logout(); navigate("/login") }
  const accLabel = session?.accountNumber ? `${t("dash.demo1.account")} ${session.accountNumber}` : ""

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-2.5 sm:py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <img src="/logo.png" alt={t("org.name")} className="h-9 w-9 shrink-0 rounded-xl bg-white object-contain" />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-slate-900">{t("my.title")}</p>
              <p className="truncate text-xs text-slate-400">{accLabel ? `${accLabel} · ` : ""}{session?.name}</p>
            </div>
          </div>

          <nav className="hidden items-center gap-1 md:flex" aria-label={t("my.title")}>
            {tabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) => `rounded-xl px-3 py-2 text-sm font-semibold transition ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-500 hover:bg-slate-50"}`}
              >
                {t(tab.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <LangSwitcher compact />
            <button
              type="button"
              onClick={logout}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 sm:h-9 sm:w-9"
              aria-label={t("common.logout")}
            >
              <FiLogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 pb-24 pt-6 md:pb-10">
        <Outlet />
        <footer className="mt-8 border-t border-slate-200 pt-4 text-center text-xs text-slate-400">
          <Link to="/privacy" className="underline-offset-2 hover:underline">{t("privacy.link")}</Link>
        </footer>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden" aria-label={t("my.title")}>
        <div className="mx-auto grid max-w-4xl grid-cols-3">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) => `flex flex-col items-center gap-1 px-2 py-2.5 text-xs font-semibold transition ${isActive ? "text-brand-700" : "text-slate-400"}`}
            >
              <tab.icon className="h-5 w-5" />
              <span className="truncate">{t(tab.key)}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}