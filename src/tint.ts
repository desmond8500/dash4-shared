/**
 * Recoloration des icônes image des plans (« couleur modifiable ») : la teinte et la saturation deviennent
 * celles de la couleur choisie, la clarté de chaque pixel garde son écart avec la couleur de base de l'icône.
 * Une icône d'une seule teinte prend exactement la couleur choisie ; une icône avec ombres et reflets les garde.
 * Fonction pure sur des pixels RGBA (ImageData.data) : utilisée par le web (écran, aperçu PDF) et le mobile.
 */

export type Rgb = [number, number, number]

/** « #rgb », « #rrggbb » ou « #rrggbbaa » → [r, g, b] (0 à 255), sinon null. */
export function parseHexColor(hex: string | null | undefined): Rgb | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(hex?.trim() ?? '')
  if (!m) return null
  let h = m[1]!
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

/** RGB (0 à 255) → HSL (h de 0 à 360, s et l de 0 à 1). */
export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h: number
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
  else if (max === gn) h = (bn - rn) / d + 2
  else h = (rn - gn) / d + 4
  return [h * 60, s, l]
}

/** HSL → RGB (0 à 255, arrondis). */
export function hslToRgb(h: number, s: number, l: number): Rgb {
  if (s === 0) {
    const v = Math.round(l * 255)
    return [v, v, v]
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const hue = (t: number) => {
    let x = t
    if (x < 0) x += 1
    if (x > 1) x -= 1
    if (x < 1 / 6) return p + (q - p) * 6 * x
    if (x < 1 / 2) return q
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6
    return p
  }
  const hn = h / 360
  return [Math.round(hue(hn + 1 / 3) * 255), Math.round(hue(hn) * 255), Math.round(hue(hn - 1 / 3) * 255)]
}

/**
 * Recolore des pixels RGBA en place. `base` : couleur d'origine de l'icône (sinon la clarté moyenne des pixels visibles).
 * La transparence ne change pas. Renvoie false (pixels intacts) si la couleur visée est invalide.
 */
export function tintPixels(data: Uint8ClampedArray | number[], target: string, base?: string | null): boolean {
  const t = parseHexColor(target)
  if (!t) return false
  const [th, ts, tl] = rgbToHsl(...t)

  let baseL: number
  const b = parseHexColor(base)
  if (b) {
    baseL = rgbToHsl(...b)[2]
  } else {
    let sum = 0
    let weight = 0
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3]! / 255
      if (!a) continue
      sum += rgbToHsl(data[i]!, data[i + 1]!, data[i + 2]!)[2] * a
      weight += a
    }
    baseL = weight ? sum / weight : tl
  }

  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue
    const l = rgbToHsl(data[i]!, data[i + 1]!, data[i + 2]!)[2]
    const [r, g, bl] = hslToRgb(th, ts, Math.min(1, Math.max(0, tl + (l - baseL))))
    data[i] = r
    data[i + 1] = g
    data[i + 2] = bl
  }
  return true
}

/** Icône image dont on peut changer la couleur (sinon l'image s'affiche telle quelle). */
export function isTintableIcon(icon: { file_path: string | null; tintable?: boolean } | null | undefined): boolean {
  return !!icon?.file_path && !!icon.tintable
}
