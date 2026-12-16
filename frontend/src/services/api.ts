import type { Account, Appeal, AppealStatus, Calculation, CategoryId, Db, NewAppealInput, Payment, Session, Stats } from "./types"
import { CATEGORIES, DEPARTMENTS, PERIOD, TARIFF, categoryById, departmentById } from "./seed"
import { loadDb, resetDb, saveDb } from "./store"
import { addBusinessDays, dateRu, money, num, round2 } from "../lib/format"

const delay = (ms = 320) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const normalizeNumber = (value: string) => value.replace(/\D/g, "")
const SESSION_KEY = "vodokanal-session"

const readSession = (): Session | null => {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw) return JSON.parse(raw) as Session
  } catch {
    return null
  }
  return null
}

const requireResident = (): Session & { accountId: string } => {
  const s = readSession()
  if (!s || s.role !== "resident" || !s.accountId) throw new Error("Требуется вход жителя")
  return s as Session & { accountId: string }
}

export const calculate = (account: Account): Calculation => {
  const accrual = round2(account.volume * TARIFF.value)
  const confirmedTotal = round2(account.payments.filter((p) => p.status === "confirmed").reduce((s, p) => s + p.amount, 0))
  const pendingTotal = round2(account.payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0))
  const due = round2(account.previousBalance + accrual - confirmedTotal)
  const dueAfterPending = round2(due - pendingTotal)
  const explanation: string[] = [
    `Объём холодной воды за ${PERIOD} года — ${num(account.volume)} м³ по счётчику ${account.meter}.`,
    `Начисление за период: ${num(account.volume)} м³ × ${money(TARIFF.value)} за м³ = ${money(accrual)}.`
  ]
  if (account.previousBalance > 0) explanation.push(`Прежний остаток — долг ${money(account.previousBalance)} за прошлые периоды, он прибавляется к сумме.`)
  if (account.previousBalance < 0) explanation.push(`Прежний остаток — переплата ${money(-account.previousBalance)}, она уменьшает сумму к оплате.`)
  if (account.previousBalance === 0) explanation.push("Прежнего остатка нет: прошлые периоды закрыты полностью.")
  if (confirmedTotal > 0) explanation.push(`Учтённые платежи: ${money(confirmedTotal)} — эта сумма уже вычтена из начисления.`)
  if (confirmedTotal === 0) explanation.push("Платежей, учтённых в этом счёте, пока нет.")
  if (due > 0) explanation.push(`Итого к оплате: ${money(due)}.`)
  if (due === 0) explanation.push("К оплате 0,00 с.: начисление полностью закрыто учтёнными платежами.")
  if (due < 0) explanation.push(`Образовалась переплата ${money(-due)} — она зачтётся в следующем периоде.`)
  if (pendingTotal > 0) explanation.push(`Платёж на сумму ${money(pendingTotal)} пока на проверке и в расчёте не учтён. После подтверждения к оплате останется ${money(Math.max(dueAfterPending, 0))}.`)
  return { account, period: TARIFF.period, tariff: TARIFF.value, volume: account.volume, accrual, previousBalance: account.previousBalance, confirmedTotal, pendingTotal, due, dueAfterPending, explanation }
}

const requireAccount = (db: Db, id: string) => {
  const account = db.accounts.find((a) => a.id === id || a.number === normalizeNumber(id))
  if (!account) throw new Error("Лицевой счёт не найден")
  return account
}

const requireAppeal = (db: Db, id: string) => {
  const appeal = db.appeals.find((a) => a.id === id || a.number === id.trim())
  if (!appeal) throw new Error("Обращение не найдено")
  return appeal
}

const pushEvent = (appeal: Appeal, title: string, text: string, author: string) => {
  appeal.events.push({ id: uid("ev"), date: new Date().toISOString(), title, text, author })
}

const paymentResolution = (account: Account, payment: Payment): string => {
  const calc = calculate(account)
  const parts = [
    `Мы нашли и подтвердили ваш платёж от ${dateRu(payment.date)} на сумму ${money(payment.amount)} (${payment.method}).`,
    `Он учтён в расчёте: начисление за ${PERIOD} — ${money(calc.accrual)} (${num(calc.volume)} м³ × ${money(calc.tariff)} за м³).`
  ]
  if (calc.due > 0) parts.push(`С учётом всех платежей осталось к оплате ${money(calc.due)}.`)
  if (calc.due === 0) parts.push("С учётом всех платежей итог к оплате — 0,00 с., задолженности нет.")
  if (calc.due < 0) parts.push(`Переплата ${money(-calc.due)} зачтётся в следующем периоде.`)
  parts.push("Приносим извинения за задержку обновления данных в квитанции.")
  return parts.join(" ")
}

const suggestedResolution = (db: Db, appeal: Appeal): string => {
  const account = requireAccount(db, appeal.accountId)
  const calc = calculate(account)
  if (appeal.category === "payment") {
    const payment = account.payments.find((p) => p.id === appeal.paymentId)
    if (payment && payment.status === "confirmed") return paymentResolution(account, payment)
    if (payment) return `Мы направили запрос в банк по платежу от ${dateRu(payment.date)} на сумму ${money(payment.amount)}. Как только поступление подтвердится, платёж будет учтён, а сумма к оплате уменьшится до ${money(Math.max(calc.dueAfterPending, 0))}. Сверка занимает до ${categoryById("payment").days} рабочих дней.`
    return "Мы проверили поступление платежей по вашему лицевому счёту. Уточните, пожалуйста, дату, сумму и способ оплаты — это ускорит поиск платежа."
  }
  if (appeal.category === "quality") return `Технический отдел проверил режим работы сети по адресу ${account.address}. В вечерние часы расход воды растёт, и давление на верхних этажах может снижаться. Специалисты скорректировали режим насосной станции и выполнили замеры давления — показатели в норме. Если слабый напор повторится, сообщите нам: назначим повторный выезд бригады.`
  if (appeal.category === "charges") return `${calc.explanation.join(" ")} Если останутся вопросы по сумме, абонентский отдел готов показать расчёт построчно.`
  return "Спасибо за обращение. По вашему вопросу подготовлена консультация специалиста абонентского отдела. Показания счётчика можно передать до 25 числа включительно через личный кабинет, по телефону или лично. При более поздней передаче начисление выполняется по среднему расходу, а после получения показаний делается перерасчёт."
}

const confirmPaymentInternal = (db: Db, accountId: string, paymentId: string) => {
  const account = requireAccount(db, accountId)
  const payment = account.payments.find((p) => p.id === paymentId)
  if (!payment) throw new Error("Платёж не найден")
  if (payment.status === "confirmed") throw new Error("Платёж уже учтён")
  payment.status = "confirmed"
  payment.note = "Подтверждён после сверки с банком"
  const linked = db.appeals.filter((a) => a.accountId === account.id && a.paymentId === paymentId)
  for (const appeal of linked) {
    pushEvent(appeal, "Платёж подтверждён", `Поступление ${money(payment.amount)} от ${dateRu(payment.date)} найдено в выписке банка и учтено в расчёте.`, "Отдел учёта платежей")
    if (appeal.status !== "closed") {
      appeal.status = "resolved"
      appeal.resolution = paymentResolution(account, payment)
      pushEvent(appeal, "Подготовлен итоговый ответ", "Расчёт обновлён, жителю сформулирован ответ простыми словами.", "Отдел учёта платежей")
    }
  }
  saveDb(db)
  return account
}

export const api = {
  reference: {
    tariff: async () => { await delay(120); return TARIFF },
    departments: async () => { await delay(120); return DEPARTMENTS },
    categories: async () => { await delay(120); return CATEGORIES }
  },
  accounts: {
    list: async (query = "") => {
      await delay()
      const db = loadDb()
      const q = query.trim().toLowerCase()
      if (!q) return db.accounts
      const digits = normalizeNumber(q)
      return db.accounts.filter((a) =>
        (digits.length > 0 && a.number.includes(digits)) ||
        a.resident.toLowerCase().includes(q) ||
        a.address.toLowerCase().includes(q)
      )
    },
    create: async (input: { number: string; resident: string; address: string; persons: number; meter: string; volume: number; previousBalance: number }) => {
      await delay(500)
      const db = loadDb()
      const digits = normalizeNumber(input.number)
      if (digits.length < 4) throw new Error("Номер счёта слишком короткий")
      if (db.accounts.some((a) => a.number === digits)) throw new Error("Лицевой счёт с таким номером уже существует")
      const account: Account = { id: `acc-${digits}`, number: digits, resident: input.resident.trim(), address: input.address.trim(), persons: input.persons, meter: input.meter.trim(), volume: input.volume, previousBalance: input.previousBalance, payments: [] }
      db.accounts.push(account)
      saveDb(db)
      return account
    },
    get: async (id: string) => {
      await delay()
      return requireAccount(loadDb(), id)
    },
    calculation: async (id: string) => {
      await delay()
      return calculate(requireAccount(loadDb(), id))
    },
    confirmPayment: async (accountId: string, paymentId: string) => {
      await delay(600)
      const db = loadDb()
      const account = confirmPaymentInternal(db, accountId, paymentId)
      return calculate(account)
    }
  },
  appeals: {
    list: async (filters?: { status?: AppealStatus | "all"; category?: CategoryId | "all"; query?: string; accountId?: string }) => {
      await delay()
      const db = loadDb()
      let items = [...db.appeals]
      if (filters?.accountId) {
        const acc = db.accounts.find((a) => a.id === filters.accountId || a.number === normalizeNumber(filters.accountId ?? ""))
        const target = acc ? acc.id : filters.accountId
        items = items.filter((a) => a.accountId === target)
      }
      if (filters?.status && filters.status !== "all") items = items.filter((a) => a.status === filters.status)
      if (filters?.category && filters.category !== "all") items = items.filter((a) => a.category === filters.category)
      const q = filters?.query?.trim().toLowerCase() ?? ""
      if (q) {
        items = items.filter((a) => {
          const account = db.accounts.find((acc) => acc.id === a.accountId)
          return a.number.includes(q) || a.text.toLowerCase().includes(q) || (account ? account.resident.toLowerCase().includes(q) || account.number.includes(q) : false)
        })
      }
      return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
    get: async (number: string) => {
      await delay()
      const db = loadDb()
      const appeal = requireAppeal(db, number)
      const account = requireAccount(db, appeal.accountId)
      return { appeal, account, calculation: calculate(account), department: departmentById(appeal.departmentId), category: categoryById(appeal.category) }
    },
    create: async (input: NewAppealInput) => {
      await delay(500)
      const db = loadDb()
      const account = requireAccount(db, input.accountId)
      const category = categoryById(input.category)
      const now = new Date()
      const number = `2026-${String(db.seq).padStart(4, "0")}`
      db.seq += 1
      let paymentId: string | undefined
      if (input.category === "payment" && input.paymentAmount && input.paymentAmount > 0) {
        paymentId = uid("p")
        account.payments.push({
          id: paymentId,
          date: input.paymentDate ? new Date(`${input.paymentDate}T12:00:00`).toISOString() : now.toISOString(),
          amount: round2(input.paymentAmount),
          method: input.paymentMethod?.trim() || "Со слов заявителя",
          status: "pending",
          note: "Заявлен жителем, ожидается сверка с банком"
        })
      }
      const appeal: Appeal = {
        id: number,
        number,
        createdAt: now.toISOString(),
        accountId: account.id,
        category: input.category,
        departmentId: category.departmentId,
        status: "new",
        dueDate: addBusinessDays(now, category.days).toISOString(),
        channel: input.channel,
        text: input.text.trim(),
        attachments: input.attachments ?? [],
        paymentId,
        events: [{ id: uid("ev"), date: now.toISOString(), title: "Обращение зарегистрировано", text: `Канал обращения: ${input.channel.toLowerCase()}. Ответственное подразделение: ${departmentById(category.departmentId).name}. Срок ответа — ${category.days} раб. дн.`, author: "Оператор абонентской службы" }]
      }
      db.appeals.push(appeal)
      saveDb(db)
      return appeal
    },
    start: async (id: string) => {
      await delay(400)
      const db = loadDb()
      const appeal = requireAppeal(db, id)
      appeal.status = "in_progress"
      pushEvent(appeal, "Передано в работу", `Обращение направлено в подразделение «${departmentById(appeal.departmentId).name}» для проверки.`, "Оператор абонентской службы")
      saveDb(db)
      return appeal
    },
    transfer: async (id: string, departmentId: string) => {
      await delay(400)
      const db = loadDb()
      const appeal = requireAppeal(db, id)
      appeal.departmentId = departmentId
      appeal.status = "in_progress"
      pushEvent(appeal, "Передано в другое подразделение", `Обращение перенаправлено в подразделение «${departmentById(departmentId).name}».`, "Оператор абонентской службы")
      saveDb(db)
      return appeal
    },
    suggest: async (id: string) => {
      await delay(200)
      const db = loadDb()
      return suggestedResolution(db, requireAppeal(db, id))
    },
    resolve: async (id: string, resolution: string) => {
      await delay(500)
      const db = loadDb()
      const appeal = requireAppeal(db, id)
      appeal.status = "resolved"
      appeal.resolution = resolution.trim()
      pushEvent(appeal, "Подготовлен итоговый ответ", "Проверка завершена, ответ жителю сформулирован простыми словами.", departmentById(appeal.departmentId).name)
      saveDb(db)
      return appeal
    },
    close: async (id: string) => {
      await delay(400)
      const db = loadDb()
      const appeal = requireAppeal(db, id)
      appeal.status = "closed"
      pushEvent(appeal, "Обращение закрыто", "Ответ направлен жителю. Обращение закрыто.", "Оператор абонентской службы")
      saveDb(db)
      return appeal
    }
  },
  stats: async (): Promise<Stats> => {
    await delay()
    const db = loadDb()
    const open = db.appeals.filter((a) => a.status === "new" || a.status === "in_progress").length
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const overdue = db.appeals.filter((a) => (a.status === "new" || a.status === "in_progress") && new Date(a.dueDate).getTime() < today).length
    const pending = db.accounts.flatMap((a) => a.payments).filter((p) => p.status === "pending")
    const dueTotal = round2(db.accounts.reduce((s, a) => s + Math.max(calculate(a).due, 0), 0))
    return { accounts: db.accounts.length, appeals: db.appeals.length, open, overdue, pendingPayments: pending.length, pendingAmount: round2(pending.reduce((s, p) => s + p.amount, 0)), dueTotal }
  },
  demo: {
    reset: async () => { await delay(300); resetDb() }
  },
  auth: {
    session: () => readSession(),
    loginStaff: async () => {
      await delay(300)
      const s: Session = { role: "staff", name: "Оператор абонентской службы" }
      localStorage.setItem(SESSION_KEY, JSON.stringify(s))
      return s
    },
    loginResident: async (number: string, pin: string) => {
      await delay(400)
      const db = loadDb()
      const account = db.accounts.find((a) => a.number === normalizeNumber(number))
      if (!account) throw new Error("Лицевой счёт не найден")
      if (pin !== "1234") throw new Error("Неверный PIN. Учебный PIN: 1234")
      const s: Session = { role: "resident", accountId: account.id, accountNumber: account.number, name: account.resident }
      localStorage.setItem(SESSION_KEY, JSON.stringify(s))
      return s
    },
    logout: () => {
      localStorage.removeItem(SESSION_KEY)
    }
  },
  resident: {
    overview: async () => {
      await delay()
      const s = requireResident()
      const db = loadDb()
      const account = requireAccount(db, s.accountId)
      const appeals = db.appeals.filter((a) => a.accountId === account.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      return { account, calculation: calculate(account), appeals }
    },
    appeal: async (number: string) => {
      await delay()
      const s = requireResident()
      const db = loadDb()
      const appeal = requireAppeal(db, number)
      if (appeal.accountId !== s.accountId) throw new Error("Обращение относится к другому лицевому счёту")
      const account = requireAccount(db, appeal.accountId)
      return { appeal, account, calculation: calculate(account), department: departmentById(appeal.departmentId), category: categoryById(appeal.category) }
    },
    create: async (input: { category: CategoryId; text: string; paymentAmount?: number; paymentDate?: string; paymentMethod?: string }) => {
      const s = requireResident()
      return api.appeals.create({ accountId: s.accountId, category: input.category, text: input.text, channel: "Личный кабинет", paymentAmount: input.paymentAmount, paymentDate: input.paymentDate, paymentMethod: input.paymentMethod })
    }
  }
}