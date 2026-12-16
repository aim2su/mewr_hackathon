import { useState } from "react"
import { Link } from "react-router-dom"
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet"
import { divIcon } from "leaflet"
import "leaflet/dist/leaflet.css"
import { api, calculate } from "../services/api"
import { useAsync, usePageTitle } from "../lib/hooks"
import { useI18n } from "../i18n"
import { ErrorBox, Loader, PageHeader, inputCls } from "../components/ui"
import { money } from "../lib/format"
import { MAP_CENTER, accountGeo } from "../lib/geo"
import type { Account } from "../services/types"

const dotIcon = (color: string) =>
  divIcon({ className: "", html: `<span class="block h-4 w-4 rounded-full border-2 border-white shadow ${color}"></span>`, iconSize: [16, 16], iconAnchor: [8, 8] })

const colorFor = (account: Account): string => {
  const calc = calculate(account)
  if (calc.pendingTotal > 0) return "bg-amber-500"
  if (calc.due > 0) return "bg-rose-500"
  return "bg-emerald-500"
}

export const MapPage = () => {
  const { t } = useI18n()
  usePageTitle(t("nav.map"))
  const [filter, setFilter] = useState<"all" | "debt" | "pending">("all")
  const { data, loading, error } = useAsync(() => api.accounts.list(), [])
  const items = (data ?? []).filter((a) => {
    const c = calculate(a)
    if (filter === "debt") return c.due > 0
    if (filter === "pending") return c.pendingTotal > 0
    return true
  })
  return (
    <div>
      <PageHeader title={t("map.title")} subtitle={t("map.subtitle")} />
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <select value={filter} onChange={(e) => setFilter(e.target.value as "all" | "debt" | "pending")} className={`${inputCls} w-auto`} aria-label={t("nav.map")}>
          <option value="all">{t("map.filter.all")}</option>
          <option value="debt">{t("map.filter.debt")}</option>
          <option value="pending">{t("map.filter.pending")}</option>
        </select>
        <span className="inline-flex items-center gap-2 text-xs text-slate-500"><span className="h-3 w-3 rounded-full bg-emerald-500" />{t("map.legend.ok")}</span>
        <span className="inline-flex items-center gap-2 text-xs text-slate-500"><span className="h-3 w-3 rounded-full bg-rose-500" />{t("map.legend.debt")}</span>
        <span className="inline-flex items-center gap-2 text-xs text-slate-500"><span className="h-3 w-3 rounded-full bg-amber-500" />{t("map.legend.pending")}</span>
      </div>
      {loading && <Loader />}
      {error && <ErrorBox message={error} />}
      {data && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
          <MapContainer center={MAP_CENTER} zoom={13} className="h-[560px] w-full">
            <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {items.map((a) => {
              const c = calculate(a)
              const geo = accountGeo(a)
              return (
                <Marker key={a.id} position={[geo.lat, geo.lng]} icon={dotIcon(colorFor(a))}>
                  <Popup>
                    <div className="min-w-[190px] text-sm">
                      <p className="font-extrabold">{a.number} · {a.resident}</p>
                      <p className="mt-1 text-xs text-slate-500">{a.address}</p>
                      <p className="mt-2 font-bold">{t("accounts.col.due")}: {money(Math.max(c.due, 0))}</p>
                      {c.pendingTotal > 0 && <p className="mt-1 text-xs font-semibold text-amber-600">{t("map.filter.pending")}</p>}
                      <Link to={`/accounts/${a.id}`} className="mt-2 inline-block text-sm font-bold text-brand-700 underline">{t("map.open")}</Link>
                    </div>
                  </Popup>
                </Marker>
              )
            })}
          </MapContainer>
        </div>
      )}
    </div>
  )
}