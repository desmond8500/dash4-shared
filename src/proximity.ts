import type { NearbyPlace } from './types.js'

/**
 * Rappels de proximité : quand le téléphone entre dans le rayon d'un chantier (tâches en cours)
 * ou d'un fournisseur (matériel à acheter), une notification. Une seule par passage : il faut
 * ressortir nettement du rayon (hystérésis) et attendre un délai avant d'être prévenu à nouveau.
 * Fonctions pures, utilisées par l'application mobile.
 */

export interface GeoPoint {
  latitude: number
  longitude: number
}

export interface ProximityPosition extends GeoPoint {
  /** Précision en mètres (si connue). */
  accuracy?: number | null
}

export interface ProximityOptions {
  /** Rayon en mètres. */
  radius: number
  /** Distance de sortie = rayon × ce facteur (1,5 par défaut). */
  exitFactor?: number
  /** Délai minimal entre deux rappels d'un même lieu (6 h par défaut). */
  cooldownMs?: number
  /** Positions moins précises ignorées (250 m par défaut). */
  maxAccuracy?: number
}

export interface ProximityPlaceState {
  inside: boolean
  notifiedAt: number | null
}

export type ProximityState = Record<string, ProximityPlaceState>

export const PROXIMITY_RADII = [150, 300, 500, 1000] as const
export const DEFAULT_PROXIMITY_RADIUS = 300

const EARTH_RADIUS = 6_371_000

/** Distance en mètres entre deux points (formule de haversine). */
export function distanceMeters(a: GeoPoint, b: GeoPoint): number {
  const rad = Math.PI / 180
  const dLat = (b.latitude - a.latitude) * rad
  const dLng = (b.longitude - a.longitude) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function hasPosition(place: NearbyPlace): place is NearbyPlace & GeoPoint {
  return place.latitude !== null && place.longitude !== null
}

/** « 120 m », « 1,4 km ». */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`
  return `${(meters / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} km`
}

/**
 * Nouvelle position : lieux à notifier et état mis à jour. Un lieu est notifié en entrant dans le rayon,
 * s'il ne l'a pas été depuis `cooldownMs` ; il n'est considéré « sorti » qu'au-delà du rayon × `exitFactor`.
 */
export function proximityCheck(
  position: ProximityPosition,
  places: NearbyPlace[],
  state: ProximityState,
  options: ProximityOptions,
  now: number = Date.now(),
): { notify: Array<{ place: NearbyPlace; distance: number }>; state: ProximityState } {
  const { radius, exitFactor = 1.5, cooldownMs = 6 * 3600_000, maxAccuracy = 250 } = options
  if (position.accuracy != null && position.accuracy > maxAccuracy) return { notify: [], state }
  const next: ProximityState = {}
  const notify: Array<{ place: NearbyPlace; distance: number }> = []
  for (const place of places) {
    if (!hasPosition(place) || place.count === 0) continue
    const prev = state[place.key] ?? { inside: false, notifiedAt: null }
    const distance = distanceMeters(position, place)
    let { inside, notifiedAt } = prev
    if (distance <= radius) {
      if (!inside && (notifiedAt === null || now - notifiedAt >= cooldownMs)) {
        notify.push({ place, distance })
        notifiedAt = now
      }
      inside = true
    } else if (distance > radius * exitFactor) {
      inside = false
    }
    next[place.key] = { inside, notifiedAt }
  }
  notify.sort((a, b) => a.distance - b.distance)
  return { notify, state: next }
}

/** Texte de la notification d'un lieu. */
export function proximityMessage(place: NearbyPlace, distance?: number): { title: string; body: string } {
  const where = distance !== undefined ? ` (${formatDistance(distance)})` : ''
  const list = (items: NearbyPlace['items']) => {
    const shown = items.slice(0, 3).map((i) => i.title)
    const more = place.count - shown.length
    return shown.join(', ') + (more > 0 ? ` et ${more} autre${more > 1 ? 's' : ''}` : '')
  }
  if (place.type === 'project') {
    const n = place.count
    return {
      title: `Chantier à proximité${where} : ${place.name}`,
      body: `${n} tâche${n > 1 ? 's' : ''} en cours : ${list(place.items)}`,
    }
  }
  const purchases = place.items.filter((i) => i.kind === 'purchase').length
  const low = place.items.filter((i) => i.kind === 'article').length
  const parts = [
    purchases ? `${purchases} commande${purchases > 1 ? 's' : ''} en cours` : '',
    low ? `${low} article${low > 1 ? 's' : ''} en stock bas` : '',
  ].filter(Boolean)
  return {
    title: `Fournisseur à proximité${where} : ${place.name}`,
    body: `À acheter — ${parts.join(', ')} : ${list(place.items)}`,
  }
}
