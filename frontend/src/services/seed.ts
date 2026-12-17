import type { Account, Appeal, AppealEvent, AppealStatus, Category, CategoryId, Db, Department, Tariff } from "./types"
import { addBusinessDays } from "../lib/format"

export const PERIOD = "Ноябрь 2026"

export const TARIFF: Tariff = {
  name: "Холодное водоснабжение",
  value: 1,
  unit: "смн/м³",
  period: "Ноябрь 2026",
  approvedBy: "Условный приказ ГУ «Водоканал» г. Душанбе № 27-у от 01.01.2026 (учебные данные)"
}

export const DEPARTMENTS_SEED: Department[] = [
  { id: "dep-abon", name: "Абонентский отдел", shortName: "Абонентский отдел", description: "Лицевые счета, начисления, перерасчёты и разъяснения по квитанциям.", phone: "доб. 201", hours: "Пн–Пт 8:00–17:00" },
  { id: "dep-pay", name: "Отдел учёта платежей", shortName: "Отдел платежей", description: "Сверка поступлений с банками и платёжными агентами, розыск и подтверждение платежей.", phone: "доб. 205", hours: "Пн–Пт 8:00–17:00" },
  { id: "dep-tech", name: "Технический отдел", shortName: "Технический отдел", description: "Эксплуатация сетей: напор, порывы, качество воды, выезды аварийных бригад.", phone: "доб. 301", hours: "Круглосуточно" },
  { id: "dep-kipia", name: "Служба КИПиА", shortName: "Служба КИПиА", description: "Поверка и замена счётчиков, опломбировка, контроль приборов учёта.", phone: "доб. 310", hours: "Пн–Пт 8:00–17:00" },
  { id: "dep-emg", name: "Аварийно-диспетчерская служба", shortName: "Аварийная служба", description: "Круглосуточные аварийные выезды: прорывы, затопления, утечки.", phone: "доб. 112", hours: "Круглосуточно" },
  { id: "dep-legal", name: "Юридический отдел", shortName: "Юридический отдел", description: "Задолженности, графики рассрочки, претензии и споры.", phone: "доб. 220", hours: "Пн–Пт 9:00–18:00" }
]

export const CATEGORIES: Category[] = [
  { id: "charges", name: "Разъяснение начислений", departmentId: "dep-abon", days: 5, description: "Вопросы по сумме в квитанции: объём, тариф, прежний остаток, учтённые платежи.", keywords: ["начисл", "сумм", "тариф", "квитанц", "долг", "остаток", "объём", "обьем", "рассчёт", "расчет", "показан"] },
  { id: "payment", name: "Платёж не учтён", departmentId: "dep-pay", days: 3, description: "Житель оплатил, но платёж не отражён в счёте. Сверка с банком и подтверждение.", keywords: ["оплат", "платёж", "платеж", "чек", "перевод", "не учт", "не вижу", "не отображ", "не появил"] },
  { id: "emergency", name: "Авария / прорыв", departmentId: "dep-emg", days: 1, description: "Прорыв трубы, затопление, утечка, авария на сети. Срочный выезд бригады.", keywords: ["прорыв", "авария", "затоп", "течёт", "порыв", "лопнул", "льётся", "льется"] },
  { id: "quality", name: "Качество услуги", departmentId: "dep-tech", days: 2, description: "Слабый напор, перебой, цвет или запах воды. Проверка сети и выезд бригады.", keywords: ["напор", "давлен", "запах", "мутн", "ржав", "цвет воды", "качеств", "перебо"] },
  { id: "meter", name: "Поверка счётчика", departmentId: "dep-kipia", days: 5, description: "Поверка, замена, опломбировка счётчика, неисправность прибора учёта.", keywords: ["поверк", "счётчик", "счетчик", "пломб", "опломб", "прибор", "сломал", "не крутит"] },
  { id: "legal", name: "Оплата и долги", departmentId: "dep-legal", days: 7, description: "График рассрочки, спор по долгу, претензии, порядок оплаты.", keywords: ["рассрочк", "график оплаты", "спор", "претензи", "суд", "не согласен", "задолжен"] },
  { id: "connection", name: "Подключение", departmentId: "dep-abon", days: 7, description: "Подключение нового объекта, техусловия, врезка в сеть.", keywords: ["подключ", "техуслови", "врезк", "новый дом", "построил"] },
  { id: "other", name: "Прочие вопросы", departmentId: "dep-abon", days: 7, description: "Справки, передача показаний, режим работы и всё, что не вошло в другие категории.", keywords: [] }
]

export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id) as Category

export const detectCategory = (text: string): CategoryId => {
  const lower = text.toLowerCase()
  const priority: CategoryId[] = ["payment", "emergency", "meter", "quality", "legal", "connection", "charges"]
  for (const id of priority) {
    const category = CATEGORIES.find((c) => c.id === id)
    if (category && category.keywords.some((k) => lower.includes(k))) return id
  }
  return "other"
}

const shift = (iso: string, hours: number) =>
  new Date(new Date(iso).getTime() + hours * 3600000).toISOString()

const seedAccounts = (): Account[] => [
  { id: "acc-100001", number: "100001", resident: "Рахимова Малика Тжураевна", address: "г. Душанбе, ул. Айни, д. 27, кв. 45", persons: 3, meter: "СВ-15 № 045123", volume: 14, meterPrev: 1456, meterCurr: 1470, previousBalance: 0, payments: [
    { id: "p-100001-1", date: "2026-12-05T12:00:00", amount: 14, method: "Приложение банка", status: "confirmed" }
  ] },
  { id: "acc-100002", number: "100002", resident: "Назаров Далер Алисович", address: "г. Душанбе, просп. Рудаки, д. 84, кв. 12", persons: 2, meter: "СВ-15 № 031877", volume: 9, meterPrev: 830, meterCurr: 839, previousBalance: 12.5, payments: [] },
  { id: "acc-100003", number: "100003", resident: "Каримова Нигина Бахтияровна", address: "г. Душанбе, ул. Мирзо Турсунзаде, д. 16, кв. 8", persons: 4, meter: "СВ-20 № 112044", volume: 18, meterPrev: 2100, meterCurr: 2118, previousBalance: 0, payments: [
    { id: "p-100003-2", date: "2026-12-12T12:00:00", amount: 18, method: "Приложение банка", status: "pending", note: "Заявлен жителем, ожидается сверка с банком" }
  ] },
  { id: "acc-100004", number: "100004", resident: "Саидов Фирдавс Муродович", address: "г. Душанбе, ул. Лохути, д. 5, кв. 3", persons: 1, meter: "СВ-15 № 098321", volume: 5, meterPrev: 112, meterCurr: 117, previousBalance: -8.4, payments: [] },
  { id: "acc-100005", number: "100005", resident: "Тжураева Заррина Алисовна", address: "г. Душанбе, ул. Карабоев, д. 62, кв. 27", persons: 3, meter: "СВ-15 № 054090", volume: 12, meterPrev: 3050, meterCurr: 3062, previousBalance: 0, payments: [
    { id: "p-100005-1", date: "2026-12-07T12:00:00", amount: 12, method: "Платёжный терминал", status: "confirmed" }
  ] },
  { id: "acc-100006", number: "100006", resident: "Мирзоев Бехруз Салимович", address: "г. Душанбе, ул. Аловеддин, д. 110, кв. 1", persons: 5, meter: "СВ-20 № 201133", volume: 22, meterPrev: 980, meterCurr: 1002, previousBalance: 31, payments: [
    { id: "p-100006-1", date: "2026-12-10T12:00:00", amount: 50, method: "Приложение банка", status: "confirmed" }
  ] },
  { id: "acc-100007", number: "100007", resident: "Алирипова Дилноза Каримовна", address: "г. Душанбе, ул. Бохтар, д. 33, кв. 14", persons: 2, meter: "СВ-15 № 077612", volume: 8, meterPrev: 540, meterCurr: 548, previousBalance: 0, payments: [
    { id: "p-100007-1", date: "2026-12-13T12:00:00", amount: 8, method: "Платёжный терминал", status: "pending", note: "Заявлен жителем, ожидается сверка с банком" }
  ] },
  { id: "acc-100008", number: "100008", resident: "Разабов Искандар Фаизович", address: "г. Душанбе, ул. Фирдавси, д. 41, кв. 6", persons: 3, meter: "СВ-15 № 063245", volume: 11, meterPrev: 1200, meterCurr: 1211, previousBalance: 0, payments: [
    { id: "p-100008-1", date: "2026-12-03T12:00:00", amount: 6, method: "Отделение банка", status: "confirmed" },
    { id: "p-100008-2", date: "2026-12-14T12:00:00", amount: 5, method: "Приложение банка", status: "confirmed" }
  ] }
]

const makeAppeal = (n: number, accountId: string, category: CategoryId, createdAt: string, status: AppealStatus, channel: string, text: string, resolution?: string, paymentId?: string, criticality: "high" | "medium" | "low" = "medium"): Appeal => {
  const cat = categoryById(category)
  const dept = DEPARTMENTS_SEED.find((d) => d.id === cat.departmentId) as Department
  const number = `2026-${String(n).padStart(4, "0")}`
  const events: AppealEvent[] = [
    { id: `${number}-e1`, date: createdAt, title: "Обращение зарегистрировано", text: `Канал обращения: ${channel.toLowerCase()}. Ответственное подразделение: ${dept.name}. Срок ответа — ${cat.days} раб. дн.`, author: "Оператор абонентской службы" }
  ]
  if (status !== "new") events.push({ id: `${number}-e2`, date: shift(createdAt, 5), title: "Передано в работу", text: `Обращение направлено в подразделение «${dept.name}» для проверки.`, author: "Оператор абонентской службы" })
  if (status === "resolved" || status === "closed") events.push({ id: `${number}-e3`, date: shift(createdAt, 26), title: "Подготовлен итоговый ответ", text: "Подразделение завершило проверку, ответ жителю сформулирован простыми словами.", author: dept.name })
  if (status === "closed") events.push({ id: `${number}-e4`, date: shift(createdAt, 30), title: "Обращение закрыто", text: "Ответ направлен жителю. Обращение закрыто.", author: "Оператор абонентской службы" })
  return { id: number, number, createdAt, accountId, category, departmentId: cat.departmentId, status, dueDate: addBusinessDays(new Date(createdAt), cat.days).toISOString(), channel, text, paymentId, resolution, events, criticality }
}

const seedAppeals = (): Appeal[] => [
  makeAppeal(1, "acc-100002", "charges", "2026-12-01T09:20:00", "closed", "Телефон", "В квитанции за ноябрь вижу долг 12,50 смн. Я всегда платил вовремя, откуда он взялся? И как получилась итоговая сумма?", "Мы проверили ваш лицевой счёт. 12,50 смн — это остаток долга за октябрь: в том месяце оплата поступила не полностью. Начисление за ноябрь — 9,00 смн (9 м³ × 1,00 смн). Итого к оплате 21,50 смн. После погашения долга в квитанции останется только текущее начисление."),
  makeAppeal(2, "acc-100003", "payment", "2026-12-12T14:05:00", "in_progress", "Телефон", "12 декабря оплатила через приложение банка 18,00 смн, деньги списались, чек есть. Но в квитанции платёж не отображается, и сумма к оплате не уменьшилась. Прошу проверить.", undefined, "p-100003-2"),
  makeAppeal(3, "acc-100005", "quality", "2026-12-15T18:40:00", "new", "Телефон", "Каждый вечер после 18:00 напор холодной воды очень слабый, на нашем пятом этаже вода еле течёт. Утром напор нормальный. Прошу разобраться."),
  makeAppeal(4, "acc-100006", "charges", "2026-12-03T11:10:00", "resolved", "Сайт", "Пришла квитанция на 22,00 смн, в прошлом месяце было заметно меньше. Прошу объяснить, из чего сложилась сумма.", "Сумма складывается так: 22 м³ × 1,00 смн = 22,00 смн за ноябрь, плюс прежний долг 31,00 смн, минус учтённый платёж 50,00 смн. Итого к оплате 3,00 смн. Объём вырос из-за большего расхода воды в ноябре — показания счётчика переданы корректно."),
  makeAppeal(5, "acc-100001", "meter", "2026-12-02T10:00:00", "closed", "Личный приём", "Прошу проверить показания счётчика за ноябрь. Объём 14 м³ кажется завышенным, обычно у нас около 10. Счётчик СВ-15 № 045123.", "Мы сверили показания счётчика: показания 1456 → 1470 м³, разница 14 м³ подтверждена. Начисление 14,00 смн (14 м³ × 1,00 смн) рассчитано верно. Ваш платёж от 5 декабря учтён полностью, задолженности нет."),
  makeAppeal(6, "acc-100007", "payment", "2026-12-13T16:30:00", "in_progress", "Телефон", "13 декабря перевела 8,00 смн через терминал, чек сохранился. В лицевом счёте платёж не появился. Прошу найти платёж.", undefined, "p-100007-1"),
  makeAppeal(7, "acc-100008", "charges", "2026-12-04T09:45:00", "closed", "Сайт", "Оплатил ноябрь двумя частями: 6,00 смн и 5,00 смн. Хочу убедиться, что оба платежа учтены и задолженности нет.", "Оба платежа учтены: 6,00 смн от 3 декабря и 5,00 смн от 14 декабря. Начисление за ноябрь — 11,00 смн (11 м³ × 1,00 смн). Итого к оплате — 0,00 смн, задолженности нет."),
  makeAppeal(8, "acc-100004", "charges", "2026-12-07T13:25:00", "resolved", "Личный приём", "Не понял строку «прежний остаток −8,40 смн» в квитанции. Это ошибка или мне должны?", "Строка «прежний остаток −8,40 смн» — это ваша переплата за прошлый период. Она уменьшает сумму: 5,00 смн за ноябрь минус 8,40 смн переплаты = 3,40 смн переплаты."),
  makeAppeal(9, "acc-100002", "emergency", "2026-12-08T08:05:00", "closed", "Телефон", "Утром 8 декабря во дворе прорвало трубу, вода льётся на дорогу. Прошу срочно направить бригаду.", "Аварийная бригада выехала в течение 40 минут. Прорыв устранён 8 декабря в 11:20, подача воды восстановлена. Приносим извинения за неудобства.", undefined, "high"),
  makeAppeal(10, "acc-100006", "connection", "2026-12-09T15:50:00", "in_progress", "Сайт", "Построил пристройку к дому, хочу подключить отдельную точку водоснабжения. Какие документы нужны и как получить техусловия?"),
  makeAppeal(11, "acc-100005", "legal", "2026-12-08T10:30:00", "new", "Письменно", "Не могу оплатить задолженность одной суммой. Прошу предоставить график рассрочки на 3 месяца."),
  makeAppeal(12, "acc-100008", "quality", "2026-12-14T19:15:00", "in_progress", "Телефон", "В воскресенье вечером напор был слабее обычного примерно на сорок минут. Прошу проверить, не было ли аварии на сети.")
]

export const buildSeed = (): Db => ({
  accounts: seedAccounts(),
  appeals: seedAppeals(),
  seq: 13,
  departments: [...DEPARTMENTS_SEED],
  chats: []
})
export const DEPARTMENTS = DEPARTMENTS_SEED