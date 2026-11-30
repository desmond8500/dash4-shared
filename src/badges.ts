import type { BadgeElement, BadgeElementType, BadgeFieldKey, BadgeHolderPayload, BadgePayload, BadgeStatus } from './types.js'

/**
 * Badges : mise en page libre d'une carte CR80 (85,6 × 54 mm) et import d'une liste de personnes.
 * Mêmes règles que `App\Support\BadgeLayout` dans l'API, qui fait le PDF.
 */

export const BADGE_CARD_LONG = 85.6
export const BADGE_CARD_SHORT = 54

/** Largeur et hauteur de la carte en mm. */
export function badgeCardSize(orientation: 'landscape' | 'portrait'): { w: number; h: number } {
  return orientation === 'portrait' ? { w: BADGE_CARD_SHORT, h: BADGE_CARD_LONG } : { w: BADGE_CARD_LONG, h: BADGE_CARD_SHORT }
}

export const BADGE_FIELD_OPTIONS: Array<{ value: BadgeFieldKey; label: string }> = [
  { value: 'full_name', label: 'Prénom et nom' },
  { value: 'firstname', label: 'Prénom' },
  { value: 'lastname', label: 'Nom' },
  { value: 'job_title', label: 'Fonction' },
  { value: 'department', label: 'Service' },
  { value: 'division', label: 'Direction' },
  { value: 'company', label: 'Société' },
  { value: 'employee_number', label: 'Matricule' },
  { value: 'number', label: 'N° de badge' },
  { value: 'valid_until', label: "Valable jusqu'au" },
  { value: 'phone', label: 'Téléphone' },
  { value: 'email', label: 'E-mail' },
  { value: 'blood_group', label: 'Groupe sanguin' },
  { value: 'emergency_contact', label: "Contact d'urgence" },
  { value: 'extra_1', label: 'Autre 1' },
  { value: 'extra_2', label: 'Autre 2' },
  { value: 'project', label: 'Projet' },
  { value: 'client', label: 'Client' },
]

export const BADGE_ELEMENT_TYPES: Array<{ value: BadgeElementType; label: string; icon: string }> = [
  { value: 'field', label: 'Champ', icon: 'pi pi-user' },
  { value: 'text', label: 'Texte', icon: 'pi pi-pencil' },
  { value: 'photo', label: 'Photo', icon: 'pi pi-image' },
  { value: 'logo', label: 'Logo', icon: 'pi pi-star' },
  { value: 'shape', label: 'Forme', icon: 'pi pi-stop' },
]

export const BADGE_STATUSES: Array<{ value: BadgeStatus; label: string; severity: 'warn' | 'info' | 'success' | 'secondary' | 'danger' }> = [
  { value: 'to_print', label: 'À imprimer', severity: 'warn' },
  { value: 'printed', label: 'Imprimé', severity: 'info' },
  { value: 'given', label: 'Remis', severity: 'success' },
  { value: 'returned', label: 'Rendu', severity: 'secondary' },
  { value: 'expired', label: 'Expiré', severity: 'secondary' },
  { value: 'lost', label: 'Perdu', severity: 'danger' },
]

export const badgeFieldLabel = (field: BadgeFieldKey | undefined): string =>
  BADGE_FIELD_OPTIONS.find((f) => f.value === field)?.label ?? 'Champ'

/** Ce qu'il faut pour remplir un champ : la personne et le badge (aperçu, liste). */
export interface BadgeFieldSource {
  firstname?: string | null
  lastname?: string | null
  job_title?: string | null
  department?: string | null
  division?: string | null
  company?: string | null
  employee_number?: string | null
  phone?: string | null
  email?: string | null
  blood_group?: string | null
  emergency_contact?: string | null
  extra_1?: string | null
  extra_2?: string | null
  number?: string | null
  /** Date au format AAAA-MM-JJ. */
  valid_until?: string | null
  project?: string | null
  client?: string | null
}

/** Texte d'un champ, comme sur le PDF : nom en majuscules, date au format JJ/MM/AAAA. */
export function badgeFieldValue(field: BadgeFieldKey | undefined, src: BadgeFieldSource): string {
  const up = (v: string | null | undefined) => (v ?? '').toLocaleUpperCase('fr-FR')
  switch (field) {
    case undefined:
      return ''
    case 'full_name':
      return `${src.firstname ?? ''} ${up(src.lastname)}`.trim()
    case 'lastname':
      return up(src.lastname).trim()
    case 'valid_until': {
      const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(src.valid_until ?? '')
      return m ? `${m[3]}/${m[2]}/${m[1]}` : ''
    }
    default:
      return (src[field] ?? '').trim()
  }
}

/** Numéro de badge : `{####}` = compteur sur 4 chiffres, `{YYYY}` / `{YY}` = année ; sans accolade, compteur à la fin. */
export function formatBadgeNumber(format: string, counter: number, at: Date = new Date()): string {
  let found = false
  const year = String(at.getFullYear())
  const out = format
    .replace(/\{(#+)\}/g, (_, hashes: string) => {
      found = true
      return String(counter).padStart(hashes.length, '0')
    })
    .replace('{YYYY}', year)
    .replace('{YY}', year.slice(2))
  return found ? out : `${out}${counter}`
}

/** Taille d'un texte en points → mm (pour l'aperçu à l'échelle). */
export const ptToMm = (pt: number): number => (pt * 25.4) / 72

const round1 = (v: number) => Math.round(v * 10) / 10

/** Identifiant libre pour un nouvel élément (« field-3 »). */
export function nextElementId(type: BadgeElementType, elements: Array<Pick<BadgeElement, 'id'>>): string {
  const used = new Set(elements.map((e) => e.id))
  let i = 1
  while (used.has(`${type}-${i}`)) i++
  return `${type}-${i}`
}

/** Nouvel élément au centre de la carte, avec des réglages par défaut selon son type. */
export function newBadgeElement(
  type: BadgeElementType,
  card: { w: number; h: number },
  elements: Array<Pick<BadgeElement, 'id'>>,
  colors: { primary?: string; text?: string } = {},
): BadgeElement {
  const size: Record<BadgeElementType, [number, number]> = {
    field: [40, 6], text: [40, 6], photo: [21, 28], logo: [20, 10], shape: [card.w, 10],
  }
  const [w, h] = size[type]
  const base: BadgeElement = {
    id: nextElementId(type, elements), type, w, h,
    x: round1((card.w - w) / 2), y: type === 'shape' ? 0 : round1((card.h - h) / 2),
  }
  switch (type) {
    case 'field':
      return { ...base, field: 'full_name', font_size: 9, bold: true, color: colors.text ?? '#111827' }
    case 'text':
      return { ...base, text: 'Texte', font_size: 8, color: colors.text ?? '#111827' }
    case 'photo':
      return { ...base, border_color: '#d1d5db' }
    case 'shape':
      return { ...base, background: colors.primary ?? '#1d4ed8' }
    default:
      return base
  }
}

/** Garde l'élément sur la carte (au moins 2 mm visibles), arrondi au dixième de mm. */
export function clampElement(el: BadgeElement, card: { w: number; h: number }): BadgeElement {
  const w = Math.min(Math.max(1, round1(el.w)), card.w + 20)
  const h = Math.min(Math.max(1, round1(el.h)), card.h + 20)
  const x = Math.min(Math.max(round1(el.x), 2 - w), card.w - 2)
  const y = Math.min(Math.max(round1(el.y), 2 - h), card.h - 2)
  return { ...el, x: round1(x), y: round1(y), w, h }
}

/** Arrondit à la grille (0,5 mm par défaut) ; `step` 0 = pas de grille. */
export const snap = (v: number, step = 0.5): number => (step > 0 ? round1(Math.round(v / step) * step) : round1(v))

/** Déplace un élément de (dx, dy) mm, sur la grille, sans le sortir de la carte. */
export function moveElement(el: BadgeElement, dx: number, dy: number, card: { w: number; h: number }, step = 0.5): BadgeElement {
  return clampElement({ ...el, x: snap(el.x + dx, step), y: snap(el.y + dy, step) }, card)
}

/** Agrandit ou réduit par le coin bas droit ; `keepRatio` garde les proportions (photo, logo). */
export function resizeElement(el: BadgeElement, dw: number, dh: number, card: { w: number; h: number }, step = 0.5, keepRatio = false): BadgeElement {
  let w = Math.max(1, snap(el.w + dw, step))
  let h = Math.max(1, snap(el.h + dh, step))
  if (keepRatio && el.w > 0 && el.h > 0) {
    const ratio = el.h / el.w
    h = round1(w * ratio)
  }
  return clampElement({ ...el, w, h }, card)
}

// --- Import d'une liste collée depuis un tableur -------------------------------------

export type ImportColumn = keyof BadgeHolderPayload | 'ignore'

export const IMPORT_COLUMNS: Array<{ value: ImportColumn; label: string }> = [
  { value: 'ignore', label: '— Ignorer —' },
  { value: 'lastname', label: 'Nom' },
  { value: 'firstname', label: 'Prénom' },
  { value: 'job_title', label: 'Fonction' },
  { value: 'department', label: 'Service' },
  { value: 'division', label: 'Direction' },
  { value: 'company_name', label: 'Société' },
  { value: 'employee_number', label: 'Matricule' },
  { value: 'phone', label: 'Téléphone' },
  { value: 'email', label: 'E-mail' },
  { value: 'blood_group', label: 'Groupe sanguin' },
  { value: 'emergency_contact', label: "Contact d'urgence" },
  { value: 'extra_1', label: 'Autre 1' },
  { value: 'extra_2', label: 'Autre 2' },
  { value: 'notes', label: 'Notes' },
]

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/**
 * Découpe un texte collé depuis Excel ou Google Sheets (tabulations), ou un CSV (`;` ou `,`),
 * en lignes de cellules ; guillemets et lignes vides gérés.
 */
export function parseSpreadsheet(text: string): string[][] {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').filter((l) => l.trim() !== '')
  if (!lines.length) return []
  const first = lines[0]!
  const sep = first.includes('\t') ? '\t' : (first.split(';').length >= first.split(',').length ? ';' : ',')
  return lines.map((line) => {
    const cells: string[] = []
    let cell = ''
    let quoted = false
    for (let i = 0; i < line.length; i++) {
      const c = line[i]!
      if (quoted) {
        if (c === '"' && line[i + 1] === '"') { cell += '"'; i++ } else if (c === '"') quoted = false
        else cell += c
      } else if (c === '"' && cell === '') quoted = true
      else if (c === sep) { cells.push(cell.trim()); cell = '' } else cell += c
    }
    cells.push(cell.trim())
    return cells
  })
}

/** Colonne devinée d'après son titre (« Prénom », « Matricule », « Tél. »…). */
export function guessColumn(header: string): ImportColumn {
  const h = plain(header)
  const rules: Array<[RegExp, ImportColumn]> = [
    [/^(prenoms?|first ?name)$/, 'firstname'],
    [/^(nom|noms|nom de famille|last ?name|name)$/, 'lastname'],
    [/^(matricule|n matricule|numero matricule|id|employee)/, 'employee_number'],
    [/(fonction|poste|titre|job)/, 'job_title'],
    [/^(service|departement)/, 'department'],
    [/^direction/, 'division'],
    [/(societe|entreprise|employeur|company)/, 'company_name'],
    [/(telephone|tel|portable|mobile|phone)/, 'phone'],
    [/(e ?mail|courriel)/, 'email'],
    [/(sang|sanguin|blood)/, 'blood_group'],
    [/urgence/, 'emergency_contact'],
    [/^autre ?1$/, 'extra_1'],
    [/^autre ?2$/, 'extra_2'],
    [/^(notes?|remarques?|commentaires?)$/, 'notes'],
  ]
  return rules.find(([re]) => re.test(h))?.[1] ?? 'ignore'
}

/** La première ligne ressemble-t-elle à des titres de colonnes ? */
export function looksLikeHeader(row: string[]): boolean {
  return row.filter((c) => guessColumn(c) !== 'ignore').length >= Math.min(2, row.length)
}

/**
 * Lignes du tableur → personnes à importer. Une ligne sans nom ni prénom est sautée ; une ligne avec un prénom
 * seul est signalée (le nom est obligatoire).
 */
export function rowsToHolders(rows: string[][], columns: ImportColumn[]): { holders: BadgeHolderPayload[]; errors: string[] } {
  const holders: BadgeHolderPayload[] = []
  const errors: string[] = []
  rows.forEach((row, i) => {
    const h: Record<string, string> = {}
    columns.forEach((col, j) => {
      const v = (row[j] ?? '').trim()
      if (col !== 'ignore' && v) h[col] = h[col] ? `${h[col]} ${v}` : v
    })
    if (!h.lastname && !h.firstname) return
    if (!h.lastname) {
      errors.push(`Ligne ${i + 1} : nom manquant (${h.firstname}).`)
      return
    }
    holders.push(h as unknown as BadgeHolderPayload)
  })
  return { holders, errors }
}

// --- Import d'une liste dans l'onglet Badges d'un projet (format d'avant) --------------

/**
 * Import d'une liste de badges collée depuis un tableur (CSV, séparateur ; , ou tabulation).
 * La première ligne donne les colonnes : prénom, nom, fonction, service, direction, matricule,
 * adresse, validité (en français ou en anglais, accents et majuscules ignorés).
 */
const COLUMNS: Record<string, keyof BadgePayload> = {
  prenom: 'firstname', prenoms: 'firstname', firstname: 'firstname',
  nom: 'lastname', lastname: 'lastname',
  fonction: 'job_title', poste: 'job_title', job_title: 'job_title',
  service: 'department', department: 'department',
  direction: 'division', division: 'division',
  matricule: 'employee_number', employee_number: 'employee_number',
  adresse: 'address', address: 'address',
  validite: 'valid_until', valable: 'valid_until', valid_until: 'valid_until',
}

const plainKey = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase().replace(/\s+/g, '_')

function splitLine(line: string, sep: string): string[] {
  const cells: string[] = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cell += '"'
        i++
      } else quoted = !quoted
    } else if (ch === sep && !quoted) {
      cells.push(cell)
      cell = ''
    } else cell += ch
  }
  cells.push(cell)
  return cells.map((c) => c.trim())
}

/** « 31/12/2027 » ou « 2027-12-31 » → « 2027-12-31 » ; sinon null. */
function isoDate(v: string): string | null {
  const fr = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v)
  if (fr) return `${fr[3]}-${fr[2]!.padStart(2, '0')}-${fr[1]!.padStart(2, '0')}`
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null
}

export function parseBadgeList(text: string): { badges: BadgePayload[]; unknownColumns: string[] } {
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim())
  if (!lines.length) return { badges: [], unknownColumns: [] }
  const header = lines[0]!
  const sep = header.includes('\t') ? '\t' : header.includes(';') ? ';' : ','
  const heads = splitLine(header, sep).map(plainKey)
  const keys = heads.map((h) => COLUMNS[h] ?? null)
  const unknownColumns = heads.filter((h, i) => h && !keys[i])
  const badges = lines.slice(1).map((line) => {
    const cells = splitLine(line, sep)
    const badge: BadgePayload = {}
    keys.forEach((key, i) => {
      const value = cells[i]?.trim()
      if (!key || !value) return
      if (key === 'valid_until') badge.valid_until = isoDate(value)
      else (badge as Record<string, string | null>)[key] = value
    })
    return badge
  }).filter((b) => b.firstname || b.lastname)
  return { badges, unknownColumns }
}
