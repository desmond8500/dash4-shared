/**
 * DashCAD dans Dash4 : messages échangés avec l'éditeur (iframe, voir `dashcad/bridge.js`) et aides communes
 * au web et au mobile.
 */
import type { InstalledSystem, PlanCadMarker } from './types.js'

/** Équipement proposé dans DashCAD pour lier un symbole. */
export interface DashcadEquipment {
  id: number
  label: string
  article_id?: number | null
  /** Système installé (pour regrouper dans la liste). */
  system?: string
}

export type DashcadToHost =
  | { dash4: 1; type: 'ready'; version: string }
  | { dash4: 1; type: 'opened' }
  | { dash4: 1; type: 'dirty' }
  | { dash4: 1; type: 'save'; doc: string; name: string; render: { url: string; width: number; height: number } | null; markers: PlanCadMarker[] }
  | { dash4: 1; type: 'pick-equipment'; index: number; code: string; tag: string; current: number | null }

export type HostToDashcad =
  | { dash4: 1; type: 'open'; doc: string | null; name: string; readOnly?: boolean; equipment: DashcadEquipment[] }
  | { dash4: 1; type: 'linked'; index: number; equipment: DashcadEquipment | null }
  | { dash4: 1; type: 'saved'; revision: number }
  | { dash4: 1; type: 'save-failed'; message: string }
  | { dash4: 1; type: 'request-save' }

const TYPES = new Set(['ready', 'opened', 'dirty', 'save', 'pick-equipment'])

/** Message venant de DashCAD (champ `dash4: 1` et type connu, contenu vérifié pour `save` et `pick-equipment`). */
export function isDashcadMessage(data: unknown): data is DashcadToHost {
  if (!data || typeof data !== 'object') return false
  const m = data as Record<string, unknown>
  if (m.dash4 !== 1 || typeof m.type !== 'string' || !TYPES.has(m.type)) return false
  if (m.type === 'save') return typeof m.doc === 'string' && typeof m.name === 'string' && Array.isArray(m.markers)
  if (m.type === 'pick-equipment') return Number.isInteger(m.index)
  return true
}

/** Équipements d'un chantier, pour les lier aux symboles DashCAD (équipements secondaires compris). */
export function dashcadEquipment(systems: Pick<InstalledSystem, 'name' | 'equipment'>[]): DashcadEquipment[] {
  const out: DashcadEquipment[] = []
  for (const system of systems) {
    for (const e of system.equipment ?? []) {
      out.push({ id: e.id, label: e.name, article_id: e.article_id, system: system.name })
    }
  }
  return out.sort((a, b) => (a.system ?? '').localeCompare(b.system ?? '', 'fr') || a.label.localeCompare(b.label, 'fr'))
}

/** Recherche dans la liste des équipements (nom ou système, sans tenir compte des accents ni de la casse). */
export function filterDashcadEquipment(list: DashcadEquipment[], query: string): DashcadEquipment[] {
  const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (!words.length) return list
  return list.filter((e) => {
    const text = fold(`${e.label} ${e.system ?? ''}`)
    return words.every((w) => text.includes(w))
  })
}

/** Taille d'un projet DashCAD en texte, lisible (« 1,2 Mo »). */
export function dashcadSize(doc: string): string {
  const bytes = new TextEncoder().encode(doc).length
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`
  return `${(bytes / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`
}
