import { describe, expect, it } from 'vitest'
import { baseName, emailPrinters, isBrowserPrintable, printerAdminUrl, SCAN_TARGETS } from '../src/printing.js'
import type { Printer } from '../src/types.js'

const printer = (over: Partial<Printer>): Printer => ({
  id: 1, name: 'Copieur', location: null, model: null, network_address: null, is_default: false, is_active: true,
  can_print_by_email: true, notes: null, created_at: null, updated_at: null, ...over,
})

describe('imprimantes', () => {
  it('garde les imprimantes par e-mail, celle par défaut en premier', () => {
    const list = emailPrinters([
      printer({ id: 1, name: 'Étage' }),
      printer({ id: 2, name: 'Accueil', can_print_by_email: false }),
      printer({ id: 3, name: 'Bureau', is_default: true }),
      printer({ id: 4, name: 'Atelier' }),
    ])
    expect(list.map((p) => p.id)).toEqual([3, 4, 1])
  })

  it('donne le lien de la page de réglage', () => {
    expect(printerAdminUrl({ network_address: '192.168.1.50' })).toBe('http://192.168.1.50')
    expect(printerAdminUrl({ network_address: 'https://copieur.local' })).toBe('https://copieur.local')
    expect(printerAdminUrl({ network_address: ' ' })).toBeNull()
    expect(printerAdminUrl({ network_address: null })).toBeNull()
  })

  it('reconnaît les fichiers imprimables par le navigateur', () => {
    expect(isBrowserPrintable('application/pdf')).toBe(true)
    expect(isBrowserPrintable('image/jpeg')).toBe(true)
    expect(isBrowserPrintable('image/tiff')).toBe(false)
    expect(isBrowserPrintable(null)).toBe(false)
  })

  it('retire l’extension pour renommer', () => {
    expect(baseName('scan 001.pdf')).toBe('scan 001')
    expect(baseName('archive.tar.gz')).toBe('archive.tar')
    expect(baseName('.env')).toBe('.env')
    expect(baseName('sans-extension')).toBe('sans-extension')
  })

  it('propose projets, rapports et devis pour classer un scan', () => {
    expect(SCAN_TARGETS.slice(0, 3).map((t) => t.type)).toEqual(['projects', 'journals', 'quotes'])
  })
})
