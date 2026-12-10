import { describe, expect, it } from 'vitest'
import { clampImagePadding, imagePaddingStyle } from '../src/images'

describe('clampImagePadding', () => {
  it('garde une marge entière entre 0 et 30', () => {
    expect(clampImagePadding(12)).toBe(12)
    expect(clampImagePadding(7.6)).toBe(8)
    expect(clampImagePadding(-5)).toBe(0)
    expect(clampImagePadding(80)).toBe(30)
  })
  it('vaut 0 sans valeur', () => {
    expect(clampImagePadding(null)).toBe(0)
    expect(clampImagePadding(undefined)).toBe(0)
    expect(clampImagePadding(Number.NaN)).toBe(0)
  })
})

describe('imagePaddingStyle', () => {
  it('aucun style sans marge', () => {
    expect(imagePaddingStyle(0)).toEqual({})
    expect(imagePaddingStyle(undefined)).toEqual({})
  })
  it('padding en % compté dans la taille de l’image', () => {
    expect(imagePaddingStyle(10)).toEqual({ padding: '10%', boxSizing: 'border-box' })
  })
})
