import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
const root = process.cwd()
const files = []
const walk = (d) => {
  for (const name of readdirSync(d)) {
    const p = join(d, name)
    const s = statSync(p)
    if (s.isDirectory()) walk(p)
    if (s.isFile() && /\.(ts|tsx)$/.test(name)) files.push(p)
  }
}
walk(join(root, "src"))
const used = new Set()
for (const p of files) {
  const src = readFileSync(p, "utf8")
  for (const m of src.matchAll(/\bt\("([^"]+)"/g)) used.add(m[1])
}
const ruSrc = readFileSync(join(root, "src", "i18n", "ru.ts"), "utf8")
const ruKeys = new Set([...ruSrc.matchAll(/"([A-Za-z0-9_.-]+)":/g)].map((m) => m[1]))
const tgSrc = readFileSync(join(root, "src", "i18n", "tg.ts"), "utf8")
const tgKeys = new Set([...tgSrc.matchAll(/"([A-Za-z0-9_.-]+)":/g)].map((m) => m[1]))
const missing = [...used].filter((k) => !ruKeys.has(k))
const families = ["status.new","status.in_progress","status.resolved","status.closed","paystatus.pending","paystatus.confirmed","paystatus.rejected","cat.charges","cat.payment","cat.quality","cat.other","dept.dep-abon","dept.dep-pay","dept.dep-tech","dept.dep-abon.short","dept.dep-pay.short","dept.dep-tech.short","cat.charges.desc","cat.payment.desc","cat.quality.desc","cat.other.desc"]
for (const k of families) if (!ruKeys.has(k)) missing.push(k)
console.log(`I18N: RU ${ruKeys.size} кл., TG ${tgKeys.size} кл., используется ${used.size}`)
if (missing.length === 0) console.log("I18N: OK (все ключи на месте)")
if (missing.length > 0) {
  console.log("I18N: НЕ ХВАТАЕТ -> " + missing.slice(0, 8).join("; "))
  process.exitCode = 1
}
const tgMissing = [...ruKeys].filter((k) => !tgKeys.has(k))
if (tgMissing.length === 0) console.log(`TG: покрытие ${tgKeys.size}/${ruKeys.size} (полный)`)
if (tgMissing.length > 0) {
  console.log("TG: НЕ ХВАТАЕТ -> " + tgMissing.slice(0, 8).join("; "))
  process.exitCode = 1
}