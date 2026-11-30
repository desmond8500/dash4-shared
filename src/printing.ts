import type { AttachableType, Printer } from './types.js'

/** Imprimantes réseau et scans : petites règles partagées par le web et le mobile. */

/** Fiches proposées pour classer un scan (l'API accepte toute fiche qui a des documents). */
export const SCAN_TARGETS: Array<{ type: AttachableType; label: string; permission: string[] }> = [
  { type: 'projects', label: 'Projet', permission: ['projects.view', 'projects.view.own'] },
  { type: 'journals', label: "Rapport d'intervention", permission: ['journals.view', 'journals.view.own'] },
  { type: 'quotes', label: 'Devis', permission: ['quotes.view', 'quotes.view.own'] },
  { type: 'invoices', label: 'Facture', permission: ['invoices.view'] },
  { type: 'purchases', label: 'Achat', permission: ['purchases.view', 'purchases.view.own'] },
  { type: 'clients', label: 'Client', permission: ['clients.view', 'clients.view.own'] },
]

/** Imprimantes qui reçoivent les impressions par e-mail, celle par défaut en premier. */
export function emailPrinters(printers: Printer[]): Printer[] {
  return printers
    .filter((p) => p.can_print_by_email)
    .sort((a, b) => Number(b.is_default) - Number(a.is_default) || a.name.localeCompare(b.name, 'fr'))
}

/** Lien vers la page de réglage de l'imprimante, sur le réseau local (« 192.168.1.50 » → « http://192.168.1.50 »). */
export function printerAdminUrl(printer: Pick<Printer, 'network_address'>): string | null {
  const address = printer.network_address?.trim()
  if (!address) return null
  return /^https?:\/\//i.test(address) ? address : `http://${address}`
}

/** Le navigateur sait-il afficher (et donc imprimer) ce fichier lui-même ? PDF et images courantes. */
export function isBrowserPrintable(mime: string | null | undefined): boolean {
  if (!mime) return false
  return mime === 'application/pdf' || ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(mime)
}

/** Nom du fichier sans son extension, pour le renommer. */
export function baseName(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot > 0 ? name.slice(0, dot) : name
}
