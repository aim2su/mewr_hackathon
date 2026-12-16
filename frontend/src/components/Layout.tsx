import { useState } from "react"
import { Link, NavLink, Outlet } from "react-router-dom"
import { FiBookOpen, FiChevronDown, FiGlobe, FiHome, FiLogOut, FiMap, FiMenu, FiMessageSquare, FiPlusCircle, FiRefreshCw, FiShield, FiUsers, FiX } from "react-icons/fi"
import { api } from "../services/api"
import { LANGS, useI18n } from "../i18n"

const nav = [
  { to: "/", key: "nav.dashboard", icon: FiHome },
  { to: "/accounts", key: "nav.accounts", icon: FiUsers },
  { to: "/appeals", key: "nav.appeals", icon: FiMessageSquare },
  { to: "/appeals/new", key: "nav.new", icon: FiPlusCircle },
  { to: "/map", key: "nav.map", icon: FiMap },
  { to: "/reference", key: "nav.reference", icon: FiBookOpen }
]

export const LangSwitcher = ({ compact = false }: { compact?: boolean }) => {
  const { lang, setLang, t } = useI18n()
  return (
    <div className={compact ? "inline-flex items-center" : "px-4 pb-3"}>
      {!compact && <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">{t("lang.label")}</span>}
      <label className="relative inline-flex w-full items-center">
        <FiGlobe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-500" />
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value as typeof lang)}
          aria-label={t("lang.label")}
          className={`w-full appearance-none rounded-xl border border-slate-200 bg-white pl-8 pr-7 text-xs font-bold text-slate-700 shadow-2xs outline-none transition hover:border-slate-300 focus:border-brand-500 ${compact ? "py-1.5" : "py-2"}`}
        >
          {LANGS.map((l) => (
            <option key={l.id} value={l.id}>{l.short}</option>
          ))}
        </select>
        <FiChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-slate-400" />
      </label>
      {!compact && lang === "tg" && <p className="mt-2 text-xs leading-snug text-slate-400">{t("lang.dataNote")}</p>}
    </div>
  )
}

export const Layout = () => {
  const { t } = useI18n()
  const [resetting, setResetting] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const session = api.auth.session()
  const items = session?.role === "superadmin" ? [...nav, { to: "/admin", key: "nav.admin", icon: FiShield }] : nav
  const reset = async () => { setResetting(true); await api.demo.reset(); window.location.assign("/") }

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-3 px-5 py-5">
          <img src="/logo.png" alt={t("org.name")} className="h-10 w-10 shrink-0 rounded-xl bg-white object-contain" />
          <div>
            <p className="text-sm font-extrabold text-slate-900">{t("app.name")}</p>
            <p className="text-xs text-slate-400">{t("app.subtitle")}</p>
          </div>
        </div>
        {session && (
          <div className="mx-3 mb-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{session.role}</p>
            <p className="truncate text-xs font-bold text-slate-700">{session.name}</p>
          </div>
        )}
        <nav className="flex-1 space-y-1 px-3 py-2" aria-label={t("nav.dashboard")}>
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/" || item.to === "/appeals"}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
            >
              <item.icon className="h-5 w-5" />
              {t(item.key)}
            </NavLink>
          ))}
        </nav>
        <LangSwitcher />
        <div className="border-t border-slate-100 p-4">
          <p className="text-xs leading-relaxed text-slate-400">{t("layout.demoNote")}</p>
          <p className="mt-1 text-xs text-slate-400"><Link to="/privacy" className="underline-offset-2 hover:underline">{t("privacy.link")}</Link></p>
          <button type="button" onClick={reset} disabled={resetting} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 disabled:opacity-60">
            <FiRefreshCw className={`h-3.5 w-3.5 ${resetting ? "animate-spin" : ""}`} />
            {t("layout.reset")}
          </button>
          <button type="button" onClick={() => { api.auth.logout(); window.location.assign("/login") }} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-50">
            <FiLogOut className="h-3.5 w-3.5" />
            {t("common.logout")}
          </button>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur md:hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <img src="/logo.png" alt={t("org.name")} className="h-8 w-8 shrink-0 rounded-lg bg-white object-contain" />
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-slate-900">{t("app.name")}</p>
                {session && <p className="truncate text-[11px] text-slate-400">{session.name}</p>}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <LangSwitcher compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700"
                aria-label="Menu"
              >
                {mobileMenuOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="border-t border-slate-100 bg-white px-4 py-3 shadow-lg">
              <nav className="grid grid-cols-1 gap-1" aria-label={t("nav.dashboard")}>
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/" || item.to === "/appeals"}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50"}`}
                  >
                    <item.icon className="h-4 w-4" />
                    {t(item.key)}
                  </NavLink>
                ))}
              </nav>
              <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                <button type="button" onClick={reset} disabled={resetting} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">
                  <FiRefreshCw className={`h-3.5 w-3.5 ${resetting ? "animate-spin" : ""}`} />
                  {t("layout.reset")}
                </button>
                <button type="button" onClick={() => { api.auth.logout(); window.location.assign("/login") }} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">
                  <FiLogOut className="h-3.5 w-3.5" />
                  {t("common.logout")}
                </button>
              </div>
            </div>
          )}
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8"><Outlet /></main>
      </div>
    </div>
  )
}