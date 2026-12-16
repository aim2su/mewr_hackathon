import { useState } from "react"
import type { FormEvent } from "react"
import { FiClock, FiPhone, FiPlusCircle, FiTrash2 } from "react-icons/fi"
import { api } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { useI18n } from "../i18n"
import { Btn, Card, ErrorBox, Field, Loader, PageHeader, inputCls } from "../components/ui"

export const Admin = () => {
  const { t } = useI18n()
  usePageTitle(t("nav.admin"))
  const { data, loading, error, reload } = useAsync(() => api.reference.departments(), [])
  const [name, setName] = useState("")
  const [shortName, setShortName] = useState("")
  const [phone, setPhone] = useState("")
  const [hours, setHours] = useState("")
  const [description, setDescription] = useState("")
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError(null)
    if (name.trim().length < 3) { setFormError(t("admin.deptName")); return }
    setBusy(true)
    try {
      await api.departments.add({ name, shortName, description, phone, hours })
      setName(""); setShortName(""); setPhone(""); setHours(""); setDescription("")
      reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "error")
    }
    setBusy(false)
  }

  const remove = async (id: string) => {
    if (!window.confirm(t("admin.confirmRemove"))) return
    setBusy(true)
    await api.departments.remove(id)
    reload()
    setBusy(false)
  }

  return (
    <div>
      <PageHeader title={t("admin.title")} subtitle={t("admin.subtitle")} />
      {loading && <Loader />}
      {error && <ErrorBox message={error} />}
      {data && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card title={t("admin.departments")}>
            <ul className="divide-y divide-slate-100">
              {data.map((d) => (
                <li key={d.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800">{d.name}</p>
                    <p className="text-xs text-slate-400">{d.description}</p>
                    <p className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1"><FiPhone className="h-3 w-3" />{d.phone}</span>
                      <span className="inline-flex items-center gap-1"><FiClock className="h-3 w-3" />{d.hours}</span>
                    </p>
                  </div>
                  <Btn variant="danger" className="px-3 py-1.5 text-xs" disabled={busy} onClick={() => remove(d.id)}><FiTrash2 className="h-3.5 w-3.5" />{t("admin.remove")}</Btn>
                </li>
              ))}
            </ul>
          </Card>
          <Card title={t("admin.addDept")}>
            <form onSubmit={add} className="space-y-3">
              <Field label={t("admin.deptName")}><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} /></Field>
              <Field label={t("admin.deptShort")}><input value={shortName} onChange={(e) => setShortName(e.target.value)} className={inputCls} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={t("admin.deptPhone")}><input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} /></Field>
                <Field label={t("admin.deptHours")}><input value={hours} onChange={(e) => setHours(e.target.value)} className={inputCls} /></Field>
              </div>
              <Field label={t("cat.charges.desc")}><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={inputCls} /></Field>
              {formError && <ErrorBox message={formError} />}
              <Btn type="submit" disabled={busy}><FiPlusCircle className="h-4 w-4" />{t("admin.add")}</Btn>
            </form>
          </Card>
        </div>
      )}
    </div>
  )
}