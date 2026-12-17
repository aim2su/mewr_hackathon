import { createContext, useContext, useEffect, useState } from "react"
import type { ReactNode } from "react"
import { ru } from "./ru"
import { tg } from "./tg"
import { en } from "./en"
import { daysUntil } from "../lib/format"

export type Lang = "ru" | "tg" | "en"

export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: "ru", label: "Русский", short: "RU" },
  { id: "tg", label: "Тоҷикӣ", short: "ТҶ" },
  { id: "en", label: "English", short: "EN" }
]

const DICTS: Record<Lang, Record<string, string>> = { ru, tg, en }
const STORAGE_KEY = "vodokanal-lang"

export type TFunc = (key: string, params?: Record<string, string | number>) => string

interface I18n {
  lang: Lang
  setLang: (l: Lang) => void
  t: TFunc
}

const Ctx = createContext<I18n>({ lang: "ru", setLang: () => undefined, t: (k) => k })

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === "ru" || saved === "tg" || saved === "en") return saved
    return "ru"
  })
  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem(STORAGE_KEY, lang)
  }, [lang])
  const t: TFunc = (key, params) => {
    let text = DICTS[lang][key] ?? ru[key] ?? key
    if (params) {
      for (const [name, value] of Object.entries(params)) {
        text = text.split(`{${name}}`).join(String(value))
      }
    }
    return text
  }
  return <Ctx.Provider value={{ lang, setLang: setLangState, t }}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)

export const dueText = (t: TFunc, iso: string) => {
  const diff = daysUntil(iso)
  if (diff < 0) return t("due.overdue", { n: -diff })
  if (diff === 0) return t("due.today")
  return t("due.left", { n: diff })
}

const CHANNEL_KEYS: Record<string, string> = {
  "Телефон": "channel.phone",
  "Личный приём": "channel.visit",
  "Сайт": "channel.site",
  "Письмо": "channel.letter",
  "Личный кабинет": "channel.cabinet"
}

export const channelText = (t: TFunc, value: string) => {
  const key = CHANNEL_KEYS[value]
  if (key) return t(key)
  return value
}

const METHOD_KEYS: Record<string, string> = {
  "Приложение банка": "pm.app",
  "Отделение банка": "pm.bank",
  "Платёжный терминал": "pm.terminal",
  "Банковский перевод": "pm.transfer"
}

export const methodText = (t: TFunc, value: string) => {
  const key = METHOD_KEYS[value]
  if (key) return t(key)
  return value
}

export const hoursText = (t: TFunc, value: string) => {
  if (value === "Круглосуточно") return t("hours.247")
  return t("hours.weekday")
}