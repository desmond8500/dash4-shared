import type { SiteSurvey, SiteSurveyNode, SiteSurveyPayload } from './types.js'

/**
 * Carte des besoins d'une visite de chantier : édition de l'arbre (sans réseau), aperçu du devis (mêmes règles que
 * l'API) et mise en page en carte mentale (branches réparties à gauche et à droite du centre).
 */

/** Couleurs proposées pour les branches. */
export const SURVEY_COLORS = ['#2563eb', '#16a34a', '#dc2626', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#4b5563'] as const

export const LOOSE_SECTION = 'Divers'

export function newUuid(): string {
  return globalThis.crypto.randomUUID()
}

/** Un nœud porte une ligne de devis s'il a un article ou une quantité. */
export function isSurveyItem(node: Pick<SiteSurveyNode, 'article_id' | 'quantity'>): boolean {
  return node.article_id !== null || node.quantity !== null
}

export function surveyChildren(nodes: SiteSurveyNode[], parentId: string | null): SiteSurveyNode[] {
  return nodes.filter((n) => n.parent_id === parentId).sort((a, b) => a.position - b.position)
}

/** Ajoute un nœud à la fin des enfants de `parentId`. La couleur d'une branche passe à ses descendants. */
export function addSurveyNode(
  nodes: SiteSurveyNode[],
  parentId: string | null,
  fields: Partial<Omit<SiteSurveyNode, 'id' | 'parent_id' | 'position'>> = {},
): { nodes: SiteSurveyNode[]; node: SiteSurveyNode } {
  const siblings = surveyChildren(nodes, parentId)
  const parent = parentId ? nodes.find((n) => n.id === parentId) : undefined
  const node: SiteSurveyNode = {
    id: newUuid(),
    parent_id: parentId,
    label: '',
    notes: null,
    article_id: null,
    article: null,
    quantity: null,
    unit: null,
    color: parent?.color ?? (parentId === null ? SURVEY_COLORS[siblings.length % SURVEY_COLORS.length] ?? null : null),
    position: siblings.length ? Math.max(...siblings.map((s) => s.position)) + 1 : 0,
    ...fields,
  }
  return { nodes: [...nodes, node], node }
}

export function updateSurveyNode(nodes: SiteSurveyNode[], id: string, fields: Partial<Omit<SiteSurveyNode, 'id'>>): SiteSurveyNode[] {
  return nodes.map((n) => (n.id === id ? { ...n, ...fields } : n))
}

/** Identifiants du nœud et de tous ses descendants. */
export function surveyDescendants(nodes: SiteSurveyNode[], id: string): Set<string> {
  const ids = new Set([id])
  let grew = true
  while (grew) {
    grew = false
    for (const n of nodes) {
      if (n.parent_id && ids.has(n.parent_id) && !ids.has(n.id)) {
        ids.add(n.id)
        grew = true
      }
    }
  }
  return ids
}

/** Retire le nœud et sa branche. */
export function removeSurveyNode(nodes: SiteSurveyNode[], id: string): SiteSurveyNode[] {
  const gone = surveyDescendants(nodes, id)
  return nodes.filter((n) => !gone.has(n.id))
}

/** Rattache un nœud à un autre parent (refusé vers lui-même ou sa propre branche), à la fin de ses enfants. */
export function moveSurveyNode(nodes: SiteSurveyNode[], id: string, parentId: string | null): SiteSurveyNode[] {
  if (parentId !== null && surveyDescendants(nodes, id).has(parentId)) return nodes
  const siblings = surveyChildren(nodes, parentId).filter((n) => n.id !== id)
  const position = siblings.length ? Math.max(...siblings.map((s) => s.position)) + 1 : 0
  return updateSurveyNode(nodes, id, { parent_id: parentId, position })
}

/** Monte (-1) ou descend (+1) un nœud parmi ses frères. */
export function shiftSurveyNode(nodes: SiteSurveyNode[], id: string, delta: -1 | 1): SiteSurveyNode[] {
  const node = nodes.find((n) => n.id === id)
  if (!node) return nodes
  const siblings = surveyChildren(nodes, node.parent_id)
  const i = siblings.findIndex((s) => s.id === id)
  const j = i + delta
  if (j < 0 || j >= siblings.length) return nodes
  const order = [...siblings]
  ;[order[i], order[j]] = [order[j]!, order[i]!]
  const positions = new Map(order.map((s, k) => [s.id, k]))
  return nodes.map((n) => (positions.has(n.id) ? { ...n, position: positions.get(n.id)! } : n))
}

/**
 * Aperçu du devis : sections titrées par le chemin des branches (« Vidéosurveillance — RDC »), lignes = nœuds
 * avec article ou quantité, « Divers » pour les lignes posées sous le centre. Mêmes règles que l'API.
 */
export function surveySections(nodes: SiteSurveyNode[]): { title: string; lines: SiteSurveyNode[] }[] {
  const sections = new Map<string, SiteSurveyNode[]>()
  const walk = (parentId: string | null, path: string[]): void => {
    for (const n of surveyChildren(nodes, parentId)) {
      if (isSurveyItem(n)) {
        const title = path.length ? path.join(' — ') : LOOSE_SECTION
        sections.set(title, [...(sections.get(title) ?? []), n])
        walk(n.id, path)
      } else {
        walk(n.id, [...path, n.label.trim() || 'Sans titre'])
      }
    }
  }
  walk(null, [])
  return [...sections].map(([title, lines]) => ({ title, lines }))
}

/** Nombre de lignes de devis que donnera la carte. */
export function surveyItemCount(nodes: SiteSurveyNode[]): number {
  return nodes.filter(isSurveyItem).length
}

export interface MindmapPlacement {
  id: string
  x: number
  y: number
  /** 1 : à droite du centre, -1 : à gauche. */
  side: 1 | -1
  depth: number
  /** Nombre d'enfants masqués (branche repliée). */
  hidden: number
}

export interface MindmapLayout {
  placements: MindmapPlacement[]
  edges: { from: string | null; to: string }[]
  /** Cadre englobant, centre en (0, 0). */
  bounds: { minX: number; maxX: number; minY: number; maxY: number }
}

/**
 * Carte mentale : le centre en (0, 0), les branches principales réparties à droite puis à gauche pour équilibrer
 * la hauteur, chaque niveau décalé de `column` ; chaque feuille occupe une rangée de `row`.
 */
export function layoutMindmap(
  nodes: SiteSurveyNode[],
  options: { row?: number; column?: number; rootGap?: number; collapsed?: Set<string> } = {},
): MindmapLayout {
  const row = options.row ?? 56
  const column = options.column ?? 200
  const rootGap = options.rootGap ?? 150
  const collapsed = options.collapsed ?? new Set<string>()
  const kids = new Map<string | null, SiteSurveyNode[]>()
  for (const n of nodes) kids.set(n.parent_id, [...(kids.get(n.parent_id) ?? []), n])
  for (const list of kids.values()) list.sort((a, b) => a.position - b.position)
  const childrenOf = (id: string | null) => (id !== null && collapsed.has(id) ? [] : (kids.get(id) ?? []))

  const weights = new Map<string, number>()
  const weight = (id: string): number => {
    const w = Math.max(1, childrenOf(id).reduce((sum, c) => sum + weight(c.id), 0))
    weights.set(id, w)
    return w
  }
  const top = kids.get(null) ?? []
  top.forEach((n) => weight(n.id))

  // Équilibre : chaque branche va du côté le moins chargé (la première à droite)
  const sides: { 1: SiteSurveyNode[]; [-1]: SiteSurveyNode[] } = { 1: [], [-1]: [] }
  let right = 0
  let left = 0
  for (const n of top) {
    const w = weights.get(n.id) ?? 1
    if (right <= left) {
      sides[1].push(n)
      right += w
    } else {
      sides[-1].push(n)
      left += w
    }
  }

  const placements: MindmapPlacement[] = []
  const edges: MindmapLayout['edges'] = []
  const place = (n: SiteSurveyNode, side: 1 | -1, depth: number, top: number, parent: string | null): void => {
    const w = weights.get(n.id) ?? 1
    placements.push({
      id: n.id,
      x: side * (rootGap + depth * column),
      y: top + (w * row) / 2,
      side,
      depth,
      hidden: collapsed.has(n.id) ? surveyDescendants(nodes, n.id).size - 1 : 0,
    })
    edges.push({ from: parent, to: n.id })
    let y = top
    for (const c of childrenOf(n.id)) {
      place(c, side, depth + 1, y, n.id)
      y += (weights.get(c.id) ?? 1) * row
    }
  }
  for (const side of [1, -1] as const) {
    const total = sides[side].reduce((sum, n) => sum + (weights.get(n.id) ?? 1), 0)
    let y = (-total * row) / 2
    for (const n of sides[side]) {
      place(n, side, 0, y, null)
      y += (weights.get(n.id) ?? 1) * row
    }
  }

  const xs = placements.map((p) => p.x)
  const ys = placements.map((p) => p.y)
  return {
    placements,
    edges,
    bounds: {
      minX: Math.min(0, ...xs),
      maxX: Math.max(0, ...xs),
      minY: Math.min(0, ...ys),
      maxY: Math.max(0, ...ys),
    },
  }
}

/** Visite vide, prête à remplir (créée sur l'appareil, envoyée plus tard). */
export function newSiteSurveyDraft(title = 'Nouvelle visite', today: Date = new Date()): SiteSurvey {
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    id: 0,
    uuid: newUuid(),
    title,
    client_id: null,
    client: null,
    project_id: null,
    project: null,
    prospect: { name: null, contact_name: null, phone: null, email: null },
    address: null,
    visited_at: `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`,
    notes: null,
    nodes: [],
    revision: 0,
    quote_id: null,
    quote: null,
    created_by: null,
    created_at: null,
    updated_at: null,
    deleted_at: null,
  }
}

/** Charge utile de `PUT site-surveys/{uuid}` : la carte entière, sans les fiches d'articles. */
export function siteSurveyPayload(survey: SiteSurvey): SiteSurveyPayload {
  return {
    title: survey.title.trim() || 'Visite sans titre',
    client_id: survey.client_id,
    project_id: survey.project_id,
    prospect: survey.client_id ? null : survey.prospect,
    address: survey.address,
    visited_at: survey.visited_at,
    notes: survey.notes,
    nodes: survey.nodes.map((n) => ({
      id: n.id,
      parent_id: n.parent_id,
      label: n.label,
      notes: n.notes,
      article_id: n.article_id,
      quantity: n.quantity,
      unit: n.unit,
      color: n.color,
      position: n.position,
    })),
  }
}
