import type { Account } from "../services/types"

const CENTER = { lat: 38.5598, lng: 68.787 }

const STREET_ANCHORS: Record<string, { lat: number; lng: number }> = {
  "айни": { lat: 38.554, lng: 68.775 },
  "рудаки": { lat: 38.5635, lng: 68.779 },
  "турсунзаде": { lat: 38.567, lng: 68.762 },
  "лохути": { lat: 38.5485, lng: 68.788 },
  "лоҳутӣ": { lat: 38.5485, lng: 68.788 },
  "карабоев": { lat: 38.572, lng: 68.799 },
  "шотемур": { lat: 38.556, lng: 68.806 },
  "бохтар": { lat: 38.536, lng: 68.766 },
  "фирдавси": { lat: 38.545, lng: 68.794 }
}

const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export const accountGeo = (account: Account): { lat: number; lng: number } => {
  const lower = account.address.toLowerCase()
  const street = Object.keys(STREET_ANCHORS).find((k) => lower.includes(k))
  const base = street ? STREET_ANCHORS[street] : CENTER
  const h1 = hash(account.number + account.address)
  const h2 = hash(account.address + account.number)
  const dLat = ((h1 % 1000) / 1000 - 0.5) * 0.012
  const dLng = ((h2 % 1000) / 1000 - 0.5) * 0.016
  return { lat: base.lat + dLat, lng: base.lng + dLng }
}

export const MAP_CENTER: [number, number] = [CENTER.lat, CENTER.lng]