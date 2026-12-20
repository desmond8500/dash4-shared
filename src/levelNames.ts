/**
 * Niveaux d'un bâtiment générés d'un coup (aperçu ; l'API applique la même logique, `LevelNames`).
 * Style court : SS2, SS1, RDC, R+1, Terrasse — style long : Sous-sol 2, Rez-de-chaussée, 1er étage, Toiture-terrasse.
 */
export type LevelNameStyle = 'short' | 'long'

export interface LevelGeneration {
  basements: number
  ground: boolean
  floors: number
  roof: boolean
  style: LevelNameStyle
}

export const MAX_BASEMENTS = 10
export const MAX_FLOORS = 80

/** Du plus bas au plus haut. */
export function levelNames(g: LevelGeneration): string[] {
  const long = g.style === 'long'
  const names: string[] = []
  for (let i = Math.min(g.basements, MAX_BASEMENTS); i >= 1; i--) names.push(long ? `Sous-sol ${i}` : `SS${i}`)
  if (g.ground) names.push(long ? 'Rez-de-chaussée' : 'RDC')
  for (let i = 1; i <= Math.min(g.floors, MAX_FLOORS); i++) names.push(long ? (i === 1 ? '1er étage' : `${i}e étage`) : `R+${i}`)
  if (g.roof) names.push(long ? 'Toiture-terrasse' : 'Terrasse')
  return names
}

/** Niveaux qui seront vraiment créés (ceux qui existent déjà, même nom, sont gardés tels quels). */
export function newLevelNames(g: LevelGeneration, existing: string[]): string[] {
  const known = new Set(existing.map((n) => n.trim().toLowerCase()))
  return levelNames(g).filter((n) => !known.has(n.toLowerCase()))
}

/**
 * Rang d'un niveau reconnu par son nom (sous-sol négatif, RDC 0, mezzanine 0,5, étage n, toiture 1000), sinon null.
 * Même logique que `LevelNames::rank` de l'API.
 */
export function levelRank(name: string): number | null {
  const n = name.trim().toLowerCase().replace(/[éèê]/g, 'e')
  let m = /^(?:ss|s-s|sous-sol|sous sol)\s*-?\s*(\d+)$/.exec(n)
  if (m) return -Number(m[1])
  if (['ss', 'sous-sol', 'sous sol'].includes(n)) return -1
  if (['rdc', 'rez-de-chaussee', 'rez de chaussee', 'r+0', 'r0'].includes(n)) return 0
  if (['mezzanine', 'entresol'].includes(n)) return 0.5
  m = /^r\s*\+\s*(\d+)$/.exec(n) ?? /^(\d+)\s*(?:er|e|eme|ème)?\s*etage$/.exec(n) ?? /^etage\s*(\d+)$/.exec(n)
  if (m) return Number(m[1])
  if (/^(?:terrasse|toiture|toit|toiture-terrasse|toiture terrasse|combles)$/.test(n)) return 1000
  return null
}

/**
 * Locaux (pièces) générés d'un coup sur un ou plusieurs niveaux (aperçu ; l'API applique la même logique, `RoomNames`).
 * Numérotation simple : Bureau 1, Bureau 2… — par niveau : Bureau 001 au RDC, 101 au R+1, S101 au SS1, M01 en mezzanine,
 * T01 en terrasse ; niveau non reconnu : « Niveau A-01 ».
 */
export type RoomNumbering = 'simple' | 'level'

export interface RoomGeneration {
  /** Locaux non numérotés, créés tels quels sur chaque niveau (Hall, Local technique…) ; voir `ROOM_PRESETS`. */
  names?: string[]
  /** Mot devant le numéro (Bureau, Chambre, Local technique…) ; vide : le numéro seul. */
  prefix: string
  /** Locaux numérotés par niveau (0 : aucun). */
  count: number
  start: number
  numbering: RoomNumbering
}

export const MAX_ROOMS_PER_LEVEL = 100
export const MAX_ROOM_NAMES = 50

/** Locaux courants non numérotés, proposés à la génération (on peut en saisir d'autres). */
export const ROOM_PRESETS: readonly string[] = [
  'Accueil',
  'Hall',
  'Couloir',
  'Palier',
  'Escalier',
  'Ascenseur',
  'Local technique',
  'Local électrique',
  'Local informatique',
  'Salle serveur',
  'Local TGBT',
  'Local sécurité',
  'Poste de garde',
  'Bureau',
  'Open space',
  'Salle de réunion',
  'Salle de conférence',
  'Direction',
  'Secrétariat',
  'Archives',
  'Réserve',
  'Stockage',
  'Cuisine',
  'Cafétéria',
  'Salle de pause',
  'Sanitaires',
  'Sanitaires hommes',
  'Sanitaires femmes',
  'Vestiaires',
  'Infirmerie',
  'Salon',
  'Séjour',
  'Chambre',
  'Salle de bain',
  'Buanderie',
  'Parking',
  'Garage',
  'Terrasse',
  'Jardin',
  'Extérieur',
]

/** Noms non numérotés nettoyés : espaces retirés, vides et doublons (sans tenir compte de la casse) écartés. */
export function cleanRoomNames(names: readonly string[] | undefined): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of names ?? []) {
    const name = raw.trim().replace(/\s+/g, ' ')
    if (!name || seen.has(name.toLowerCase())) continue
    seen.add(name.toLowerCase())
    out.push(name)
  }
  return out.slice(0, MAX_ROOM_NAMES)
}

/** Code du niveau dans un numéro de local (voir `roomNames`). */
export function levelRoomCode(levelName: string): string {
  const rank = levelRank(levelName)
  if (rank === null) return `${levelName.trim()}-`
  if (rank === 1000) return 'T'
  if (rank === 0.5) return 'M'
  if (rank < 0) return `S${-rank}`
  return String(rank)
}

/** Locaux d'un niveau : d'abord les noms non numérotés, puis les locaux numérotés. */
export function roomNames(levelName: string, g: RoomGeneration): string[] {
  const count = Math.max(0, Math.min(Math.floor(g.count), MAX_ROOMS_PER_LEVEL))
  const start = Math.max(0, Math.floor(g.start))
  const prefix = g.prefix.trim()
  const names: string[] = cleanRoomNames(g.names)
  for (let n = start; n < start + count; n++) {
    const number = g.numbering === 'level' ? `${levelRoomCode(levelName)}${String(n).padStart(2, '0')}` : String(n)
    const name = prefix ? `${prefix} ${number}` : number
    if (!names.some((n) => n.toLowerCase() === name.toLowerCase())) names.push(name)
  }
  return names
}

/** Locaux à créer sur un niveau : ceux qui existent déjà (même nom, sans tenir compte de la casse) sont gardés. */
export function newRoomNames(levelName: string, g: RoomGeneration, existing: string[]): string[] {
  const known = new Set(existing.map((n) => n.trim().toLowerCase()))
  return roomNames(levelName, g).filter((n) => !known.has(n.toLowerCase()))
}
