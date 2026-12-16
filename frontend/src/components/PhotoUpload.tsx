import { useRef, useState } from "react"
import { FiCamera, FiImage, FiX } from "react-icons/fi"
import { useI18n } from "../i18n"
import { Btn, Spinner } from "./ui"
import type { Attachment } from "../services/types"

const MAX_COUNT = 3

const uid = () => `att-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const readFile = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error("read"))
    reader.readAsDataURL(file)
  })

const compress = async (file: File): Promise<string> => {
  const dataUrl = await readFile(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error("decode"))
      el.src = dataUrl
    })
    const scale = Math.min(1, 1280 / Math.max(img.width, img.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(img.width * scale))
    canvas.height = Math.max(1, Math.round(img.height * scale))
    const ctx = canvas.getContext("2d")
    if (!ctx) return dataUrl
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL("image/jpeg", 0.8)
  } catch {
    if (file.size > 1500000) throw new Error("big")
    return dataUrl
  }
}

export const PhotoUpload = ({ value, onChange }: { value: Attachment[]; onChange: (list: Attachment[]) => void }) => {
  const { t } = useI18n()
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const handle = async (files: FileList | null) => {
    setError(null)
    if (!files || files.length === 0) return
    const room = MAX_COUNT - value.length
    if (room <= 0) { setError(t("att.err.count")); return }
    setBusy(true)
    const added: Attachment[] = []
    for (const file of Array.from(files).slice(0, room)) {
      try {
        const dataUrl = await compress(file)
        added.push({ id: uid(), name: file.name, mime: file.type || "image/heic", size: dataUrl.length, dataUrl })
      } catch {
        setError(t("att.err.big"))
      }
    }
    onChange([...value, ...added])
    setBusy(false)
    if (inputRef.current) inputRef.current.value = ""
  }
  return (
    <div>
      <input ref={inputRef} type="file" accept="image/*,.heic,.heif" multiple className="hidden" onChange={(e) => handle(e.target.files)} aria-label={t("att.add")} />
      <div className="flex flex-wrap items-center gap-3">
        <Btn variant="secondary" disabled={busy || value.length >= MAX_COUNT} onClick={() => inputRef.current?.click()}>
          {busy ? <Spinner className="h-4 w-4" /> : <FiCamera className="h-4 w-4" />}{t("att.add")}
        </Btn>
        <p className="text-xs text-slate-400">{t("att.hint")}</p>
      </div>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
      {value.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {value.map((a) => (
            <div key={a.id} className="relative">
              <img src={a.dataUrl} alt={a.name} className="h-24 w-24 rounded-xl border border-slate-200 object-cover" />
              <button type="button" onClick={() => onChange(value.filter((x) => x.id !== a.id))} className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow transition hover:bg-rose-700" aria-label={t("common.cancel")}>
                <FiX className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
      {value.length === 0 && <p className="mt-3 flex items-center gap-2 text-xs text-slate-300"><FiImage className="h-4 w-4" />{value.length} / {MAX_COUNT}</p>}
    </div>
  )
}