import type { Account, Appeal, AppealStatus, Calculation, CategoryId, ChatMessage, Db, Department, NewAppealInput, Payment, ResidentUser, Role, Session, Stats } from "./types"
import { CATEGORIES, PERIOD, TARIFF, categoryById } from "./seed"
import { loadDb, resetDb, saveDb } from "./store"
import { addBusinessDays, dateRu, money, num, round2 } from "../lib/format"

const delay = (ms = 320) => new Promise<void>((r) => setTimeout(r, ms))
const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const norm = (v: string) => v.replace(/\D/g, "")
const SESSION_KEY = "vodokanal-session"
const STAFF_CREDS: Array<{ login: string; password: string; role: Role }> = [
  { login: "admin", password: "123", role: "superadmin" },
  { login: "operator", password: "123", role: "operator" }
]
const readSession = (): Session | null => { try { const raw = localStorage.getItem(SESSION_KEY); if (raw) return JSON.parse(raw) as Session } catch { return null } return null }
const writeSession = (s: Session) => { localStorage.setItem(SESSION_KEY, JSON.stringify(s)) }
const getResidents = (db: Db): ResidentUser[] => { if (!db.residents) db.residents = []; return db.residents }
const reqRes = (): Session => { const s = readSession(); if (!s || s.role !== "resident") throw new Error("Auth required"); return s }
export const departmentById = (id: string): Department => { const db = loadDb(); return db.departments.find((d) => d.id === id) ?? { id, name: id, shortName: id, description: "", phone: "", hours: "" } }

export const calculate = (account: Account, periodLabel?: string): Calculation => {
  const volume = (account.meterCurr != null && account.meterPrev != null) ? round2(account.meterCurr - account.meterPrev) : account.volume
  const accrual = round2(volume * TARIFF.value)
  const confirmedTotal = round2(account.payments.filter((p) => p.status === "confirmed").reduce((s, p) => s + p.amount, 0))
  const pendingTotal = round2(account.payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0))
  const due = round2(account.previousBalance + accrual - confirmedTotal)
  const dueAfterPending = round2(due - pendingTotal)
  const period = periodLabel ?? TARIFF.period.toLowerCase()
  const explanation: string[] = []
  if (account.meterPrev != null && account.meterCurr != null) {
    explanation.push(`Показания счётчика: ${num(account.meterPrev)} → ${num(account.meterCurr)} м³ (объём ${num(volume)} м³)`)
  } else { explanation.push(`Расчётный объём: ${num(volume)} м³`) }
  explanation.push(`Начислено за ${period}: ${num(volume)} м³ × ${money(TARIFF.value)} = ${money(accrual)}`)
  explanation.push(`Прежний остаток: ${money(account.previousBalance)}, учтено платежей: ${money(confirmedTotal)}, к оплате: ${money(due)}`)
  if (pendingTotal > 0) explanation.push(`Неподтверждённые платежи: ${money(pendingTotal)}; ориентировочный остаток после проверки: ${money(Math.max(dueAfterPending, 0))}`)
  return { account, period: periodLabel ?? TARIFF.period, tariff: TARIFF.value, volume, accrual, previousBalance: account.previousBalance, confirmedTotal, pendingTotal, due, dueAfterPending, explanation }
}

const reqAcc = (db: Db, id: string) => { const a = db.accounts.find((x) => x.id === id || x.number === norm(id)); if (!a) throw new Error("Account not found"); return a }
const reqApp = (db: Db, id: string) => { const a = db.appeals.find((x) => x.id === id || x.number === id.trim()); if (!a) throw new Error("Appeal not found"); return a }
const pushEv = (a: Appeal, title: string, text: string, author: string) => { a.events.push({ id: uid("ev"), date: new Date().toISOString(), title, text, author }) }

const payRes = (account: Account, payment: Payment): string => {
  const c = calculate(account)
  return `Платёж от ${dateRu(payment.date)} на сумму ${money(payment.amount)} (${payment.method}) подтверждён и зачтён по лицевому счёту № ${account.number}. Начисление за ${PERIOD.toLowerCase()}: ${money(c.accrual)}. Итого к оплате: ${money(Math.max(c.due, 0))}.`
}

const sugRes = (db: Db, appeal: Appeal): string => {
  const acc = reqAcc(db, appeal.accountId)
  const c = calculate(acc)
  const dept = departmentById(appeal.departmentId)
  if (appeal.category === "payment") {
    const p = acc.payments.find((x) => x.id === appeal.paymentId)
    if (p && p.status === "confirmed") return payRes(acc, p)
    if (p) return `Платёж ${money(p.amount)} от ${dateRu(p.date)} проверяется. После зачёта ориентировочная сумма к оплате: ${money(Math.max(c.dueAfterPending, 0))} (срок рассмотрения до ${categoryById("payment").days} раб. дней).`
  }
  return `Обращение по адресу ${acc.address} передано в подразделение «${dept.name}». Специалисты проверят ситуацию и направят итоговый ответ в установленный срок.`
}

const confirmPay = (db: Db, accountId: string, paymentId: string) => {
  const account = reqAcc(db, accountId)
  const payment = account.payments.find((p) => p.id === paymentId)
  if (!payment) throw new Error("Payment not found")
  if (payment.status === "confirmed") throw new Error("Already confirmed")
  payment.status = "confirmed"
  payment.note = "Confirmed"
  for (const appeal of db.appeals.filter((a) => a.accountId === account.id && a.paymentId === paymentId)) {
    pushEv(appeal, "Payment confirmed", `${money(payment.amount)} confirmed`, "Billing")
    if (appeal.status !== "closed") { appeal.status = "resolved"; appeal.resolution = payRes(account, payment) }
  }
  saveDb(db); return account
}

export const api = {
  reference: { tariff: async () => { await delay(120); return TARIFF }, departments: async () => { await delay(120); return loadDb().departments }, categories: async () => { await delay(120); return CATEGORIES } },
  departments: {
    add: async (input: { name: string; shortName: string; description: string; phone: string; hours: string }) => { await delay(400); const db = loadDb(); const dept: Department = { id: `dep-${uid("d")}`, name: input.name.trim(), shortName: input.shortName.trim() || input.name.trim(), description: input.description.trim(), phone: input.phone.trim(), hours: input.hours.trim() }; db.departments.push(dept); saveDb(db); return dept },
    remove: async (id: string) => { await delay(400); const db = loadDb(); db.departments = db.departments.filter((d) => d.id !== id); saveDb(db) }
  },
  accounts: {
    list: async (query = "") => { await delay(); const db = loadDb(); const q = query.trim().toLowerCase(); if (!q) return db.accounts; const d = norm(q); return db.accounts.filter((a) => (d.length > 0 && a.number.includes(d)) || a.resident.toLowerCase().includes(q) || a.address.toLowerCase().includes(q)) },
    create: async (input: { number: string; resident: string; address: string; persons: number; meter: string; volume: number; meterPrev: number; meterCurr: number; previousBalance: number }) => { await delay(500); const db = loadDb(); const d = norm(input.number); if (d.length < 4) throw new Error("Short number"); if (db.accounts.some((a) => a.number === d)) throw new Error("Exists"); const acc: Account = { id: `acc-${d}`, number: d, resident: input.resident.trim(), address: input.address.trim(), persons: input.persons, meter: input.meter.trim(), volume: input.meterCurr - input.meterPrev, meterPrev: input.meterPrev, meterCurr: input.meterCurr, previousBalance: input.previousBalance, payments: [] }; db.accounts.push(acc); saveDb(db); return acc },
    get: async (id: string) => { await delay(); return reqAcc(loadDb(), id) },
    calculation: async (id: string, periodLabel?: string) => { await delay(); return calculate(reqAcc(loadDb(), id), periodLabel) },
    confirmPayment: async (accountId: string, paymentId: string) => { await delay(600); const db = loadDb(); return calculate(confirmPay(db, accountId, paymentId)) }
  },
  appeals: {
    list: async (filters?: { status?: AppealStatus | "all"; category?: CategoryId | "all"; query?: string; accountId?: string; departmentId?: string }) => { await delay(); const db = loadDb(); let items = [...db.appeals]; if (filters?.accountId) { const acc = db.accounts.find((a) => a.id === filters.accountId || a.number === norm(filters.accountId ?? "")); items = items.filter((a) => a.accountId === (acc ? acc.id : filters.accountId)) } if (filters?.departmentId) items = items.filter((a) => a.departmentId === filters.departmentId); if (filters?.status && filters.status !== "all") items = items.filter((a) => a.status === filters.status); if (filters?.category && filters.category !== "all") items = items.filter((a) => a.category === filters.category); const q = filters?.query?.trim().toLowerCase() ?? ""; if (q) items = items.filter((a) => { const acc = db.accounts.find((x) => x.id === a.accountId); return a.number.includes(q) || a.text.toLowerCase().includes(q) || (acc ? acc.resident.toLowerCase().includes(q) || acc.number.includes(q) : false) }); return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) },
    get: async (number: string) => { await delay(); const db = loadDb(); const appeal = reqApp(db, number); const account = reqAcc(db, appeal.accountId); return { appeal, account, calculation: calculate(account), department: departmentById(appeal.departmentId), category: categoryById(appeal.category) } },
    create: async (input: NewAppealInput) => { await delay(500); const db = loadDb(); const account = reqAcc(db, input.accountId); const category = categoryById(input.category); const now = new Date(); const number = `2026-${String(db.seq).padStart(4, "0")}`; db.seq += 1; let paymentId: string | undefined; if (input.category === "payment" && input.paymentAmount && input.paymentAmount > 0) { paymentId = uid("p"); account.payments.push({ id: paymentId, date: input.paymentDate ? new Date(`${input.paymentDate}T12:00:00`).toISOString() : now.toISOString(), amount: round2(input.paymentAmount), method: input.paymentMethod?.trim() || "Client", status: "pending", note: "Pending" }) } const appeal: Appeal = { id: number, number, createdAt: now.toISOString(), accountId: account.id, category: input.category, departmentId: category.departmentId, status: "new", dueDate: addBusinessDays(now, category.days).toISOString(), channel: input.channel, text: input.text.trim(), paymentId, attachments: input.attachments ?? [], criticality: input.criticality, events: [{ id: uid("ev"), date: now.toISOString(), title: "Created", text: `${departmentById(category.departmentId).name} (${category.days}d)`, author: "Operator" }] }; db.appeals.push(appeal); saveDb(db); return appeal },
    start: async (id: string) => { await delay(400); const db = loadDb(); const a = reqApp(db, id); a.status = "in_progress"; pushEv(a, "Started", departmentById(a.departmentId).name, "Operator"); saveDb(db); return a },
    transfer: async (id: string, departmentId: string) => { await delay(400); const db = loadDb(); const a = reqApp(db, id); a.departmentId = departmentId; a.status = "in_progress"; pushEv(a, "Transferred", departmentById(departmentId).name, "Operator"); saveDb(db); return a },
    update: async (id: string, updates: { departmentId?: string; criticality?: string }) => { await delay(400); const db = loadDb(); const a = reqApp(db, id); if (updates.departmentId) { a.departmentId = updates.departmentId; pushEv(a, "Transferred", departmentById(updates.departmentId).name, "Operator"); } if (updates.criticality) { a.criticality = updates.criticality as any; pushEv(a, "Criticality updated", `Критичность: ${updates.criticality}`, "Operator"); } a.status = "in_progress"; saveDb(db); return a },
    suggest: async (id: string) => { await delay(200); const db = loadDb(); return sugRes(db, reqApp(db, id)) },
    resolve: async (id: string, resolution: string) => { await delay(500); const db = loadDb(); const a = reqApp(db, id); a.status = "resolved"; a.resolution = resolution.trim(); pushEv(a, "Resolved", a.resolution, departmentById(a.departmentId).name); saveDb(db); return a },
    close: async (id: string) => { await delay(400); const db = loadDb(); const a = reqApp(db, id); a.status = "closed"; pushEv(a, "Closed", "Closed", "Operator"); saveDb(db); return a }
  },
  chat: {
    list: async (appealId: string) => { await delay(150); return loadDb().chats.filter((c) => c.appealId === appealId).sort((a, b) => a.date.localeCompare(b.date)) },
    send: async (appealId: string, author: "resident" | "staff", authorName: string, text: string) => { await delay(200); const db = loadDb(); const msg: ChatMessage = { id: uid("msg"), appealId, author, authorName, text: text.trim(), date: new Date().toISOString() }; db.chats.push(msg); saveDb(db); return msg }
  },
  stats: async (): Promise<Stats> => { await delay(); const db = loadDb(); const open = db.appeals.filter((a) => a.status === "new" || a.status === "in_progress").length; const now = new Date(); const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(); const overdue = db.appeals.filter((a) => (a.status === "new" || a.status === "in_progress") && new Date(a.dueDate).getTime() < today).length; const pending = db.accounts.flatMap((a) => a.payments).filter((p) => p.status === "pending"); const dueTotal = round2(db.accounts.reduce((s, a) => s + Math.max(calculate(a).due, 0), 0)); return { accounts: db.accounts.length, appeals: db.appeals.length, open, overdue, pendingPayments: pending.length, pendingAmount: round2(pending.reduce((s, p) => s + p.amount, 0)), dueTotal } },
  auth: {
    session: () => readSession(),
    loginRole: async (role: Role) => { await delay(300); const name = role === "superadmin" ? "Superadmin" : "Operator"; const s: Session = { role, login: role, name }; writeSession(s); return s },
    loginStaff: async (login: string, password: string) => { await delay(350); const clean = login.trim().toLowerCase(); if (!clean || !password.trim()) throw new Error("Login and password required"); const m = STAFF_CREDS.find((c) => c.login === clean && c.password === password.trim()); if (!m) throw new Error("Invalid staff credentials (demo password: 123)"); const name = m.role === "superadmin" ? "Superadmin" : "Operator"; const s: Session = { role: m.role, login: m.login, name }; writeSession(s); return s },
    registerResidentAccount: async (input: { name: string; login: string; password: string }) => { await delay(400); const cleanName = input.name.trim(); const cleanLogin = input.login.trim().toLowerCase(); if (cleanName.length < 2) throw new Error("Name required"); if (cleanLogin.length < 3) throw new Error("Login min 3 chars"); if (input.password.trim().length < 4) throw new Error("Password min 4 chars"); const db = loadDb(); const list = getResidents(db); if (list.some((r) => r.login === cleanLogin)) throw new Error("Login exists"); const user: ResidentUser = { id: uid("res"), name: cleanName, login: cleanLogin, password: input.password.trim() }; list.push(user); saveDb(db); const s: Session = { role: "resident", login: user.login, name: user.name }; writeSession(s); return s },
    loginResidentAccount: async (loginOrAccount: string, secret: string) => { await delay(400); const raw = loginOrAccount.trim(); if (!raw || !secret.trim()) throw new Error("Login/account and password/PIN required"); const db = loadDb(); const list = getResidents(db); const u = list.find((r) => r.login === raw.toLowerCase() && r.password === secret.trim()); if (u) { const acc = u.accountId ? db.accounts.find((a) => a.id === u.accountId) : undefined; const s: Session = { role: "resident", login: u.login, name: u.name, accountId: acc?.id, accountNumber: acc?.number }; writeSession(s); return s } const d = norm(raw); const acc = d ? db.accounts.find((a) => a.number === d) : undefined; if (!acc) throw new Error("Account not found"); if (secret.trim() !== "1234") throw new Error("Invalid PIN (demo PIN: 1234)"); const s: Session = { role: "resident", login: acc.number, accountId: acc.id, accountNumber: acc.number, name: acc.resident }; writeSession(s); return s },
    loginResident: async (number: string, pin: string) => api.auth.loginResidentAccount(number, pin),
    logout: () => { localStorage.removeItem(SESSION_KEY) }
  },
  resident: {
    overview: async () => { await delay(); const s = reqRes(); const db = loadDb(); if (!s.accountId) return { needsAccount: true as const, session: s, availableAccounts: db.accounts }; const account = reqAcc(db, s.accountId); const appeals = db.appeals.filter((a) => a.accountId === account.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); return { needsAccount: false as const, session: s, account, calculation: calculate(account), appeals, availableAccounts: db.accounts } },
    linkAccount: async (accountNumber: string) => { await delay(400); const s = reqRes(); const d = norm(accountNumber); if (d.length < 4) throw new Error("Invalid account number"); const db = loadDb(); const acc = db.accounts.find((a) => a.number === d); if (!acc) throw new Error("Account not found"); const u = getResidents(db).find((r) => r.login === s.login); if (u) { u.accountId = acc.id; u.accountNumber = acc.number; saveDb(db) } const updated: Session = { ...s, accountId: acc.id, accountNumber: acc.number, name: u?.name || s.name }; writeSession(updated); return updated },
    openNewAccount: async (input: { number?: string; address: string; persons?: number; meter?: string; volume?: number; previousBalance?: number }) => { await delay(450); const s = reqRes(); if (input.address.trim().length < 5) throw new Error("Address required"); const db = loadDb(); const d = norm(input.number ?? "") || String(100010 + db.accounts.length); if (db.accounts.some((a) => a.number === d)) throw new Error("Account exists"); const vol = Math.max(0, input.volume ?? 8); const acc: Account = { id: `acc-${d}`, number: d, resident: s.name, address: input.address.trim(), persons: Math.max(1, input.persons ?? 3), meter: input.meter?.trim() || "SV-15", volume: vol, meterPrev: 0, meterCurr: vol, previousBalance: input.previousBalance ?? 0, payments: [] }; db.accounts.push(acc); const u = getResidents(db).find((r) => r.login === s.login); if (u) { u.accountId = acc.id; u.accountNumber = acc.number } saveDb(db); const updated: Session = { ...s, accountId: acc.id, accountNumber: acc.number, name: s.name }; writeSession(updated); return updated },
    appeal: async (number: string) => { await delay(); const s = reqRes(); if (!s.accountId) throw new Error("Link account first"); const db = loadDb(); const appeal = reqApp(db, number); if (appeal.accountId !== s.accountId) throw new Error("Other account"); const account = reqAcc(db, appeal.accountId); return { appeal, account, calculation: calculate(account), department: departmentById(appeal.departmentId), category: categoryById(appeal.category) } },
    create: async (input: { category: CategoryId; text: string; paymentAmount?: number; paymentDate?: string; paymentMethod?: string; attachments?: NewAppealInput["attachments"]; criticality?: string }) => { const s = reqRes(); if (!s.accountId) throw new Error("Link account first"); return api.appeals.create({ accountId: s.accountId, category: input.category, text: input.text, channel: "Cabinet", paymentAmount: input.paymentAmount, paymentDate: input.paymentDate, paymentMethod: input.paymentMethod, attachments: input.attachments, criticality: (input.criticality as any) || "medium" }) }
  },
  demo: { reset: async () => { await delay(300); resetDb() } }
}