import type { AppealStatus, CategoryId, PaymentStatus } from "../services/types"

export const money = (value: number) => {
  const formatted = new Intl.NumberFormat("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value).replace("TJS", "").trim()
  return `${formatted} смн`
}

export const num = (value: number) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(value).replace("TJS", "").trim()

export const dateRu = (iso: string) =>
  new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })

export const shortDate = (iso: string) => new Date(iso).toLocaleDateString("ru-RU")

export const dateTimeRu = (iso: string) =>
  new Date(iso).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })

export const round2 = (value: number) => Math.round(value * 100) / 100

export const addBusinessDays = (from: Date, days: number) => {
  const d = new Date(from)
  let left = days
  while (left > 0) {
    d.setDate(d.getDate() + 1)
    const day = d.getDay()
    if (day !== 0 && day !== 6) left -= 1
  }
  return d
}

export const daysUntil = (iso: string) => {
  const now = new Date()
  const due = new Date(iso)
  const startNow = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startDue = new Date(due.getFullYear(), due.getMonth(), due.getDate())
  return Math.round((startDue.getTime() - startNow.getTime()) / 86400000)
}

export const appealStatusMeta: Record<AppealStatus, { badge: string; dot: string }> = {
  new: { badge: "bg-sky-100 text-sky-700", dot: "bg-sky-500" },
  in_progress: { badge: "bg-amber-100 text-amber-700", dot: "bg-amber-500" },
  resolved: { badge: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
  closed: { badge: "bg-slate-200 text-slate-600", dot: "bg-slate-400" }
}

export const paymentStatusMeta: Record<PaymentStatus, { badge: string }> = {
  pending: { badge: "bg-amber-100 text-amber-700" },
  confirmed: { badge: "bg-emerald-100 text-emerald-700" },
  rejected: { badge: "bg-rose-100 text-rose-700" }
}

export const categoryBadge: Record<CategoryId, string> = {
  charges: "bg-brand-100 text-brand-700",
  payment: "bg-violet-100 text-violet-700",
  quality: "bg-cyan-100 text-cyan-700",
  other: "bg-slate-200 text-slate-600",
  meter: "bg-indigo-100 text-indigo-700",
  emergency: "bg-rose-100 text-rose-700",
  legal: "bg-amber-100 text-amber-700",
  connection: "bg-teal-100 text-teal-700"
}