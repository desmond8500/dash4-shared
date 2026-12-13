import type { Rack, RackFace, RackItem, RackItemType } from './types.js'

/**
 * Baies (racks) : types d'éléments (même liste que RackTypes de l'API), placement par U, place libre.
 * Les unités sont comptées du bas (U1) vers le haut.
 */
export interface RackItemTypeDefinition {
  value: RackItemType
  label: string
  /** Hauteur habituelle en U. */
  height: number
  color: string
}

export const RACK_ITEM_TYPES: RackItemTypeDefinition[] = [
  { value: 'patch_panel', label: 'Panneau de brassage', height: 1, color: '#1f2937' },
  { value: 'cable_manager', label: 'Passe-câbles', height: 1, color: '#9ca3af' },
  { value: 'switch', label: 'Switch', height: 1, color: '#2563eb' },
  { value: 'router', label: 'Routeur', height: 1, color: '#0891b2' },
  { value: 'firewall', label: 'Pare-feu', height: 1, color: '#dc2626' },
  { value: 'load_balancer', label: 'Répartiteur de charge', height: 1, color: '#db2777' },
  { value: 'server', label: 'Serveur', height: 2, color: '#475569' },
  { value: 'nvr', label: 'Enregistreur (NVR / DVR)', height: 2, color: '#7c3aed' },
  { value: 'nas', label: 'NAS', height: 2, color: '#16a34a' },
  { value: 'storage', label: 'Baie de stockage', height: 2, color: '#d97706' },
  { value: 'tape', label: 'Lecteur de bandes', height: 2, color: '#78716c' },
  { value: 'kvm', label: 'Console KVM', height: 1, color: '#4b5563' },
  { value: 'monitor', label: 'Écran', height: 6, color: '#1e40af' },
  { value: 'shelf', label: 'Tablette', height: 1, color: '#a8a29e' },
  { value: 'ups', label: 'Onduleur', height: 2, color: '#0f766e' },
  { value: 'pdu', label: 'Bandeau de prises (PDU)', height: 1, color: '#ea580c' },
  { value: 'blank', label: 'Obturateur', height: 1, color: '#d1d5db' },
  { value: 'other', label: 'Autre', height: 1, color: '#64748b' },
]

export const RACK_HEIGHTS = [6, 9, 12, 15, 18, 22, 24, 27, 32, 36, 42, 45, 47, 48]

export const rackItemType = (type: string): RackItemTypeDefinition =>
  RACK_ITEM_TYPES.find((t) => t.value === type) ?? RACK_ITEM_TYPES[RACK_ITEM_TYPES.length - 1]!

export const rackItemColor = (item: Pick<RackItem, 'type' | 'color'>): string => item.color || rackItemType(item.type).color

export const rackItemName = (item: Pick<RackItem, 'type' | 'label'>): string => item.label || rackItemType(item.type).label

/** Dernière unité occupée (en haut). */
export const rackItemTop = (item: Pick<RackItem, 'position_u' | 'height_u'>): number => item.position_u + item.height_u - 1

/** Texte lisible (blanc ou noir) sur une couleur de fond. */
export function rackTextColor(hex: string): string {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#111827' : '#ffffff'
}

/**
 * La place est-elle libre ? `null` si oui, sinon l'élément qui gêne ou « top » si ça dépasse la baie.
 * `ignoreId` : l'élément qu'on déplace.
 */
export function rackConflict(
  rack: Pick<Rack, 'height_u' | 'items'>,
  bottom: number,
  height: number,
  face: RackFace,
  ignoreId: number | null = null,
): RackItem | 'top' | 'bottom' | null {
  if (bottom < 1) return 'bottom'
  const top = bottom + height - 1
  if (top > rack.height_u) return 'top'
  return rack.items.find((i) => i.face === face && i.id !== ignoreId && bottom <= rackItemTop(i) && top >= i.position_u) ?? null
}

/** Unités libres d'une face. */
export function rackFreeUnits(rack: Pick<Rack, 'height_u' | 'items'>, face: RackFace = 'front'): number {
  const used = new Set<number>()
  for (const i of rack.items) if (i.face === face) for (let u = i.position_u; u <= rackItemTop(i); u++) used.add(u)
  return rack.height_u - used.size
}

/** Plus haute position libre pouvant recevoir `height` U (pour proposer une place), ou null. */
export function rackFirstFreeSlot(rack: Pick<Rack, 'height_u' | 'items'>, height: number, face: RackFace = 'front'): number | null {
  for (let bottom = rack.height_u - height + 1; bottom >= 1; bottom--) if (rackConflict(rack, bottom, height, face) === null) return bottom
  return null
}
