import type { Db } from "./types"
import { buildSeed } from "./seed"

const STORAGE_KEY = "vodokanal-abonent-db-v3"

export const saveDb = (db: Db) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

export const loadDb = (): Db => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Db
      if (parsed && Array.isArray(parsed.accounts) && Array.isArray(parsed.appeals)) return parsed
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }
  const fresh = buildSeed()
  saveDb(fresh)
  return fresh
}

export const resetDb = (): Db => {
  const fresh = buildSeed()
  saveDb(fresh)
  return fresh
}