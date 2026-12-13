import { describe, expect, it } from 'vitest'
import { hslToRgb, isTintableIcon, parseHexColor, rgbToHsl, tintPixels } from '../src/tint'

describe('recoloration des icônes', () => {
  it('lit les couleurs hexadécimales', () => {
    expect(parseHexColor('#0069B8')).toEqual([0, 105, 184])
    expect(parseHexColor('#f00')).toEqual([255, 0, 0])
    expect(parseHexColor('#11223380')).toEqual([17, 34, 51])
    expect(parseHexColor('rouge')).toBeNull()
    expect(parseHexColor(null)).toBeNull()
  })

  it('convertit RGB ↔ HSL sans perte visible', () => {
    for (const c of [[0, 105, 184], [220, 38, 38], [4, 120, 87], [128, 128, 128]] as [number, number, number][]) {
      expect(hslToRgb(...rgbToHsl(...c))).toEqual(c)
    }
  })

  it('donne exactement la couleur choisie à une icône d\'une seule teinte, transparence gardée', () => {
    const px = [0, 105, 184, 255, 0, 105, 184, 128, 0, 0, 0, 0]
    expect(tintPixels(px, '#dc2626', '#0069B8')).toBe(true)
    expect(px.slice(0, 4)).toEqual([220, 38, 38, 255])
    expect(px.slice(4, 8)).toEqual([220, 38, 38, 128])
    expect(px.slice(8)).toEqual([0, 0, 0, 0])
  })

  it('garde les nuances : un reflet reste plus clair, une ombre plus foncée', () => {
    // base bleue, reflet bleu clair, ombre bleu foncé
    const px = [0, 105, 184, 255, 102, 170, 230, 255, 0, 52, 92, 255]
    tintPixels(px, '#16a34a', '#0069B8')
    const l = (i: number) => rgbToHsl(px[i]!, px[i + 1]!, px[i + 2]!)[2]
    expect(l(4)).toBeGreaterThan(l(0))
    expect(l(8)).toBeLessThan(l(0))
    expect(rgbToHsl(px[4]!, px[5]!, px[6]!)[0]).toBeCloseTo(rgbToHsl(22, 163, 74)[0], 0)
  })

  it('prend la clarté moyenne comme base sans couleur d\'origine, et ignore une couleur invalide', () => {
    const px = [0, 105, 184, 255]
    tintPixels(px, '#7c3aed')
    expect(px).toEqual([124, 58, 237, 255])
    expect(tintPixels(px, 'violet')).toBe(false)
    expect(px).toEqual([124, 58, 237, 255])
  })

  it('reconnaît les icônes image à couleur modifiable', () => {
    expect(isTintableIcon({ file_path: 'plan-icons/3/file', tintable: true })).toBe(true)
    expect(isTintableIcon({ file_path: 'plan-icons/3/file', tintable: false })).toBe(false)
    expect(isTintableIcon({ file_path: null, tintable: true })).toBe(false)
    expect(isTintableIcon(null)).toBe(false)
  })
})
