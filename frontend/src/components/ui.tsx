import { useState } from "react"
import type { ButtonHTMLAttributes, ReactNode } from "react"
import { FiAlertTriangle, FiCheck, FiCopy, FiInbox } from "react-icons/fi"
import { appealStatusMeta, categoryBadge, paymentStatusMeta } from "../lib/format"
import { useI18n } from "../i18n"
import type { AppealStatus, CategoryId, PaymentStatus } from "../services/types"

export const Spinner = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg className={`animate-spin text-current ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
  </svg>
)

export const Loader = ({ text }: { text?: string }) => {
  const { t } = useI18n()
  return <div className="flex items-center justify-center gap-3 py-16 text-slate-500"><Spinner />{text ?? t("common.loading")}</div>
}

export const ErrorBox = ({ message }: { message: string }) => (
  <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
    <FiAlertTriangle className="mt-0.5 h-5 w-5 shrink-0" /><span>{message}</span>
  </div>
)

export const Empty = ({ title, text }: { title: string; text?: string }) => (
  <div className="flex flex-col items-center gap-2 py-14 text-center text-slate-500">
    <FiInbox className="h-8 w-8 text-slate-300" />
    <p className="font-medium text-slate-600">{title}</p>
    {text && <p className="text-sm">{text}</p>}
  </div>
)

export const Badge = ({ className, children }: { className: string; children: ReactNode }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>{children}</span>
)

export const StatusBadge = ({ status }: { status: AppealStatus }) => {
  const { t } = useI18n()
  const meta = appealStatusMeta[status]
  return <Badge className={meta.badge}><span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />{t(`status.${status}`)}</Badge>
}

export const PaymentBadge = ({ status }: { status: PaymentStatus }) => {
  const { t } = useI18n()
  return <Badge className={paymentStatusMeta[status].badge}>{t(`paystatus.${status}`)}</Badge>
}

export const CategoryBadge = ({ id }: { id: CategoryId }) => {
  const { t } = useI18n()
  return <Badge className={categoryBadge[id]}>{t(`cat.${id}`)}</Badge>
}

export const Card = ({ title, action, children, className = "" }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
    {(title || action) && (
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{title}</h2>
        {action}
      </header>
    )}
    <div className="p-5">{children}</div>
  </section>
)

export const PageHeader = ({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </header>
)

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" | "success" }

export const Btn = ({ variant = "primary", className = "", type = "button", ...rest }: BtnProps) => {
  const styles: Record<string, string> = {
    primary: "bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-300",
    secondary: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:text-slate-400",
    ghost: "text-brand-700 hover:bg-brand-50 disabled:text-slate-400",
    danger: "bg-rose-600 text-white hover:bg-rose-700 disabled:bg-rose-300",
    success: "bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-emerald-300"
  }
  return <button type={type} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed ${styles[variant]} ${className}`} {...rest} />
}

export const StatCard = ({ icon, label, value, hint, tone = "bg-brand-50 text-brand-600" }: { icon: ReactNode; label: string; value: string; hint?: string; tone?: string }) => (
  <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between gap-2">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
    </div>
    <p className="mt-2 text-2xl font-extrabold text-slate-900">{value}</p>
    {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
  </article>
)

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-slate-600">{label}</span>
    {children}
  </label>
)

export const inputCls = "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200"

export const CopyBtn = ({ text }: { text: string }) => {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }
  return (
    <Btn variant="secondary" className="px-3 py-1.5 text-xs" onClick={copy}>
      {copied ? <FiCheck className="h-4 w-4 text-emerald-600" /> : <FiCopy className="h-4 w-4" />}
      {copied ? t("common.copied") : t("common.copy")}
    </Btn>
  )
}

export const StatusStepper = ({ status }: { status: AppealStatus }) => {
  const { t } = useI18n()
  const steps: AppealStatus[] = ["new", "in_progress", "resolved", "closed"]
  const current = steps.indexOf(status)
  return (
    <ol className="flex flex-wrap items-center gap-y-2">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center">
          <span className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold ${i < current ? "bg-emerald-50 text-emerald-700" : i === current ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-400"}`}>
            <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${i < current ? "bg-emerald-500 text-white" : i === current ? "bg-white/25 text-white" : "bg-slate-300 text-white"}`}>{i < current ? "✓" : i + 1}</span>
            {t(`status.${s}`)}
          </span>
          {i < steps.length - 1 && <span className={`mx-1.5 h-0.5 w-4 sm:w-6 ${i < current ? "bg-emerald-400" : "bg-slate-200"}`} />}
        </li>
      ))}
    </ol>
  )
}

export const Input = ({ value, onChange, placeholder = "", type = "text", className = "" }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string; className?: string }) => (
  <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 ${className}`} />
)