/**
 * Outils pratiques : calculs et conversions faits dans le web et le mobile (hors ligne compris).
 * Un nouvel outil s'ajoute ici et dans `config/dash4.php` (practical_tools) de l'API, avec le même code.
 */

export interface PracticalToolDefinition {
  /** Code de l'outil, le même que dans l'API. */
  slug: string
  name: string
  description: string
  /** Nom d'icône PrimeIcons (web) ; le mobile choisit la sienne. */
  icon: string
}

export const PRACTICAL_TOOLS: PracticalToolDefinition[] = [
  {
    slug: 'galaxy-dimension-text',
    name: 'Texte pour centrale Galaxy Dimension',
    description: 'Convertit un texte (nom de zone, de groupe, message) en codes à saisir au clavier de la centrale.',
    icon: 'pi pi-language',
  },
  {
    slug: 'extincteurs',
    name: "Choisir un extincteur",
    description: "Classes de feu, extincteur adapté (ou interdit) à chacune, utilisation et rappels de sécurité.",
    icon: 'pi pi-shield',
  },
]

export const practicalTool = (slug: string) => PRACTICAL_TOOLS.find((t) => t.slug === slug)

/* ---- Galaxy Dimension : texte → codes du clavier ---- */

/** Table de la centrale : lettre (en minuscule) → code à deux chiffres. */
export const GALAXY_DIMENSION_CODES: Record<string, string> = {
  a: '13', à: '13', b: '15', c: '16', d: '17', e: '18', é: '18', è: '18', f: '19', g: '20', h: '22', i: '23', j: '24',
  k: '25', l: '26', m: '27', n: '28', o: '31', p: '33', q: '34', r: '35', s: '36', t: '37', u: '38', v: '40', w: '41',
  x: '42', y: '44', z: '45', ' ': '10',
  '0': '00', '1': '01', '2': '02', '3': '03', '4': '04', '5': '05', '6': '06', '7': '07', '8': '08', '9': '09',
}

/** Longueur au-delà de laquelle la centrale coupe le texte (nom de zone ou de groupe). */
export const GALAXY_DIMENSION_MAX_LENGTH = 16

export interface GalaxyChar {
  char: string
  /** Code à saisir, ou null si le caractère n'existe pas sur la centrale. */
  code: string | null
  /** Lettre accentuée absente de la table, remplacée par la lettre sans accent (ê → e). */
  approximated: boolean
}

export interface GalaxyResult {
  chars: GalaxyChar[]
  /** Codes dans l'ordre, sans les caractères inconnus. */
  codes: string[]
  /** Caractères sans code (ignorés dans `codes`), sans doublon. */
  unknown: string[]
  /** Plus long que ce que la centrale garde. */
  tooLong: boolean
}

/** Convertit un texte en codes du clavier Galaxy Dimension (même table que l'outil d'origine). */
export function galaxyDimensionText(text: string): GalaxyResult {
  const chars: GalaxyChar[] = Array.from(text.toLowerCase()).map((char) => {
    const direct = GALAXY_DIMENSION_CODES[char]
    if (direct) return { char, code: direct, approximated: false }
    const base = char.normalize('NFD').replace(/[̀-ͯ]/g, '')
    const fallback = base !== char ? GALAXY_DIMENSION_CODES[base] : undefined
    return fallback ? { char, code: fallback, approximated: true } : { char, code: null, approximated: false }
  })
  return {
    chars,
    codes: chars.flatMap((c) => (c.code ? [c.code] : [])),
    unknown: [...new Set(chars.filter((c) => !c.code).map((c) => c.char))],
    tooLong: Array.from(text).length > GALAXY_DIMENSION_MAX_LENGTH,
  }
}

/* ---- Extincteurs : classes de feu et extincteurs adaptés ---- */

export type FireClassKey = 'A' | 'B' | 'C' | 'D' | 'F' | 'electrique'

export interface FireClass {
  key: FireClassKey
  /** Lettre affichée (⚡ pour le risque électrique, qui n'est pas une classe de la norme). */
  label: string
  name: string
  examples: string
  color: string
  textColor: string
}

export const FIRE_CLASSES: FireClass[] = [
  { key: 'A', label: 'A', name: 'Matériaux solides', examples: 'Bois, papier, carton, tissu, plastique…', color: '#15803d', textColor: '#ffffff' },
  { key: 'B', label: 'B', name: 'Liquides inflammables', examples: 'Essence, gasoil, alcool, solvants, peintures…', color: '#dc2626', textColor: '#ffffff' },
  { key: 'C', label: 'C', name: 'Gaz', examples: 'Butane, propane, gaz naturel, acétylène…', color: '#1d4ed8', textColor: '#ffffff' },
  { key: 'D', label: 'D', name: 'Métaux', examples: 'Magnésium, aluminium en poudre, sodium, titane…', color: '#facc15', textColor: '#111827' },
  { key: 'F', label: 'F', name: 'Huiles et graisses de cuisson', examples: 'Friteuses, huiles et graisses végétales ou animales…', color: '#111827', textColor: '#ffffff' },
  { key: 'electrique', label: '⚡', name: 'Appareils sous tension', examples: 'Tableaux électriques, baies, onduleurs, moteurs… (couper le courant si possible)', color: '#7c3aed', textColor: '#ffffff' },
]

/** Adapté, possible avec réserve, ou à ne pas utiliser. */
export type ExtinguisherFit = 'yes' | 'limited' | 'no'

export interface Extinguisher {
  key: string
  name: string
  agent: string
  /** Code couleur de l'étiquette (bandeau). */
  color: string
  fit: Record<FireClassKey, ExtinguisherFit>
  /** Précision pour une utilisation « avec réserve ». */
  notes: Partial<Record<FireClassKey, string>>
  pros: string[]
  cons: string[]
  /** Lieux où on l'installe en général. */
  where: string
}

export const EXTINGUISHERS: Extinguisher[] = [
  {
    key: 'eau',
    name: 'Eau pulvérisée avec additif',
    agent: 'Eau + additif (AB)',
    color: '#15803d',
    fit: { A: 'yes', B: 'limited', C: 'no', D: 'no', F: 'no', electrique: 'limited' },
    notes: {
      B: "Seulement si l'étiquette indique la classe B (additif « AB »).",
      electrique: "Seulement si l'étiquette indique « utilisable sur feux électriques jusqu'à 1000 V », à 1 m au moins.",
    },
    pros: ['Très efficace sur les feux de solides', 'Refroidit et limite la reprise du feu'],
    cons: ["Dangereux sur l'électricité sans la mention 1000 V", 'Interdit sur les métaux et les huiles de cuisson'],
    where: 'Bureaux, couloirs, locaux d\'archives, établissements recevant du public',
  },
  {
    key: 'co2',
    name: 'Dioxyde de carbone (CO₂)',
    agent: 'CO₂ (gaz)',
    color: '#111827',
    fit: { A: 'no', B: 'yes', C: 'no', D: 'no', F: 'no', electrique: 'yes' },
    notes: {},
    pros: ['Idéal sur les appareils électriques et les liquides', 'Ne laisse aucun résidu, n\'abîme pas le matériel'],
    cons: ['Peu efficace sur les solides (le feu peut reprendre)', 'Asphyxiant en local fermé ; diffuseur très froid (brûlure)'],
    where: 'Locaux techniques, tableaux électriques, salles serveurs, baies',
  },
  {
    key: 'poudre-abc',
    name: 'Poudre polyvalente ABC',
    agent: 'Poudre chimique (phosphate)',
    color: '#ca8a04',
    fit: { A: 'yes', B: 'yes', C: 'yes', D: 'no', F: 'no', electrique: 'yes' },
    notes: {
      C: "Couper d'abord l'arrivée de gaz si possible : éteindre une fuite qui continue crée un risque d'explosion.",
    },
    pros: ['Très polyvalent (A, B, C et électricité)', 'Efficace et rapide'],
    cons: ['Très salissant, poudre partout', 'Abîme le matériel électronique, réduit la visibilité'],
    where: 'Parkings, ateliers, chaufferies, véhicules, extérieurs',
  },
  {
    key: 'poudre-d',
    name: 'Poudre spéciale métaux (D)',
    agent: 'Poudre spéciale (chlorure de sodium, graphite…)',
    color: '#facc15',
    fit: { A: 'no', B: 'no', C: 'no', D: 'yes', F: 'no', electrique: 'no' },
    notes: {},
    pros: ['Seul extincteur adapté aux feux de métaux', 'Étouffe sans réagir avec le métal'],
    cons: ['Réservé aux métaux', "À choisir selon le métal présent (voir l'étiquette)"],
    where: 'Industries et ateliers travaillant les métaux légers',
  },
  {
    key: 'classe-f',
    name: 'Spécial classe F',
    agent: 'Solution chimique spéciale huiles',
    color: '#4b5563',
    fit: { A: 'limited', B: 'no', C: 'no', D: 'no', F: 'yes', electrique: 'no' },
    notes: { A: "Souvent aussi utilisable sur les solides (A) : vérifier l'étiquette." },
    pros: ['Spécial huiles et graisses de cuisson', 'Forme une couche isolante qui empêche la reprise'],
    cons: ['Réservé aux cuisines', "Jamais d'eau sur une huile en feu (projection explosive)"],
    where: 'Cuisines professionnelles, restauration, friteuses',
  },
]

export const EXTINGUISHER_FIT_LABELS: Record<ExtinguisherFit, string> = {
  yes: 'Adapté',
  limited: 'Avec réserve',
  no: 'À ne pas utiliser',
}

/** Extincteurs pour une classe de feu : adaptés d'abord, puis avec réserve, puis à ne pas utiliser. */
export function extinguishersFor(fireClass: FireClassKey): Array<{ extinguisher: Extinguisher; fit: ExtinguisherFit; note: string | null }> {
  const order: Record<ExtinguisherFit, number> = { yes: 0, limited: 1, no: 2 }
  return EXTINGUISHERS.map((extinguisher) => ({ extinguisher, fit: extinguisher.fit[fireClass], note: extinguisher.notes[fireClass] ?? null }))
    .sort((a, b) => order[a.fit] - order[b.fit])
}

/** Utilisation, dans l'ordre. */
export const EXTINGUISHER_STEPS: Array<{ title: string; text: string }> = [
  { title: 'Tirer', text: 'Retirer la goupille de sécurité (et percuter si l\'appareil le demande).' },
  { title: 'Viser', text: 'Diriger la lance vers la base des flammes, à 2 ou 3 m, dos à une sortie.' },
  { title: 'Presser', text: 'Appuyer sur la poignée, par pressions courtes si besoin.' },
  { title: 'Balayer', text: 'Balayer de gauche à droite à la base du feu, jusqu\'à extinction ; surveiller la reprise.' },
]

export const EXTINGUISHER_REMINDERS: string[] = [
  "Donner l'alerte et faire évacuer avant d'attaquer le feu ; appeler les secours si nécessaire.",
  "Identifier la classe de feu avant d'agir ; couper l'électricité ou le gaz si possible.",
  'Ne jamais tourner le dos au feu et garder une sortie derrière soi.',
  "Si le feu ne baisse pas après un extincteur, ne pas insister : sortir et fermer la porte.",
  "Jamais d'eau sur une huile de cuisson en feu ni sur un feu de métaux.",
  "Faire vérifier les extincteurs au moins une fois par an par une personne qualifiée ; contrôler entre-temps la goupille, le scellé, le manomètre et la date.",
]
