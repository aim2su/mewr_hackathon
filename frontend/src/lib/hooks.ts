import { useCallback, useEffect, useState } from "react"
import { useI18n } from "../i18n"

export const useAsync = <T>(fn: () => Promise<T>, deps: unknown[]) => {
  const { t } = useI18n()
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const reload = useCallback(() => setTick((t2) => t2 + 1), [])
  useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)
    fn()
      .then((result) => {
        if (alive) {
          setData(result)
          setLoading(false)
        }
      })
      .catch((e: unknown) => {
        if (alive) {
          setError(e instanceof Error ? e.message : t("common.unknownError"))
          setLoading(false)
        }
      })
    return () => {
      alive = false
    }
  }, [...deps, tick])
  return { data, loading, error, reload }
}

export const usePageTitle = (title: string) => {
  const { t, lang } = useI18n()
  useEffect(() => {
    document.title = `${title} · ${t("app.titleSuffix")}`
  }, [title, lang])
}