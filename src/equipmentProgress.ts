import type { EquipmentStatus } from './types.js'

/**
 * Avancement d'un système calculé depuis l'état de ses équipements (même règle que l'API, `EquipmentProgress`) :
 * prévu 0 %, posé 60 %, en panne 60 % (posé, à reprendre), mis en service 100 %, déposé non compté,
 * pondéré par la quantité. Sert à l'aperçu immédiat (hors ligne compris).
 */
export const EQUIPMENT_PROGRESS_WEIGHTS: Partial<Record<EquipmentStatus, number>> = {
  planned: 0,
  installed: 60,
  faulty: 60,
  commissioned: 100,
}

/** null : aucun équipement à compter. */
export function equipmentProgress(equipment: Array<{ status: { value: EquipmentStatus } | EquipmentStatus; quantity?: number | null }>): number | null {
  let total = 0
  let score = 0
  for (const e of equipment) {
    const status = typeof e.status === 'string' ? e.status : e.status.value
    const weight = EQUIPMENT_PROGRESS_WEIGHTS[status]
    if (weight === undefined) continue
    const n = Math.max(0, e.quantity ?? 1)
    total += n
    score += n * weight
  }
  return total ? Math.floor(score / total) : null
}
