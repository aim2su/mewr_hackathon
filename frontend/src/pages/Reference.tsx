import { FiClock, FiInfo, FiPhone } from "react-icons/fi"
import { api } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { hoursText, useI18n } from "../i18n"
import { Card, ErrorBox, Loader, PageHeader } from "../components/ui"
import { money } from "../lib/format"

export const Reference = () => {
  const { t } = useI18n()
  usePageTitle(t("nav.reference"))
  const { data, loading, error } = useAsync(async () => ({
    tariff: await api.reference.tariff(),
    departments: await api.reference.departments(),
    categories: await api.reference.categories()
  }), [])
  return (
    <div>
      <PageHeader title={t("nav.reference")} subtitle={t("ref.subtitle")} />
      {loading && <Loader />}
      {error && <ErrorBox message={error} />}
      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card title={t("ref.tariffCard")}>
              <p className="text-3xl font-extrabold text-slate-900">{money(data.tariff.value)} <span className="text-base font-semibold text-slate-400">{t("common.perM3")}</span></p>
              <p className="mt-2 text-sm text-slate-600">{t("service.water")} · {t("ref.period", { period: t("period.nov2026.cap") })}</p>
              <p className="mt-1 text-xs text-slate-400">{data.tariff.approvedBy}</p>
            </Card>
            <Card title={t("ref.formulaCard")}>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="rounded-xl bg-slate-50 px-4 py-3">{t("ref.formula1")}</li>
                <li className="rounded-xl bg-slate-50 px-4 py-3">{t("ref.formula2")}</li>
                <li className="rounded-xl bg-amber-50 px-4 py-3 text-amber-700">{t("ref.formula3")}</li>
              </ul>
            </Card>
          </div>
          <Card title={t("ref.catCard")}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
                    <th className="pb-3 pr-4 font-semibold">{t("appeals.col.category")}</th>
                    <th className="pb-3 pr-4 font-semibold">{t("ref.col.includes")}</th>
                    <th className="pb-3 pr-4 font-semibold">{t("appeals.col.dept")}</th>
                    <th className="pb-3 font-semibold">{t("appeals.col.due")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.categories.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 pr-4 font-bold text-slate-800">{t(`cat.${c.id}`)}</td>
                      <td className="py-3 pr-4 text-slate-500">{t(`cat.${c.id}.desc`)}</td>
                      <td className="py-3 pr-4">{t(`dept.${c.departmentId}`)}</td>
                      <td className="py-3 font-semibold text-brand-700">{t("ref.days", { n: c.days })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {data.departments.map((d) => (
              <Card key={d.id} title={t(`dept.${d.id}.short`)}>
                <p className="text-sm font-bold text-slate-800">{t(`dept.${d.id}`)}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{t(`dept.${d.id}.desc`)}</p>
                <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><FiPhone className="h-4 w-4 text-brand-600" />{d.phone}</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-slate-600"><FiClock className="h-4 w-4 text-brand-600" />{hoursText(t, d.hours)}</p>
              </Card>
            ))}
          </div>
          <p className="flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"><FiInfo className="mt-0.5 h-4 w-4 shrink-0" />{t("ref.note")}</p>
        </div>
      )}
    </div>
  )
}