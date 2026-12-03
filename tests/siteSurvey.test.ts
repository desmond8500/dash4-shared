import { describe, expect, it, vi } from 'vitest'
import {
  addSurveyNode,
  layoutMindmap,
  moveSurveyNode,
  newSiteSurveyDraft,
  removeSurveyNode,
  shiftSurveyNode,
  siteSurveyPayload,
  surveyItemCount,
  surveySections,
  updateSurveyNode,
} from '../src/siteSurvey'
import { createApiClient } from '../src/client'
import type { SiteSurveyNode } from '../src/types'

function tree(): SiteSurveyNode[] {
  let nodes: SiteSurveyNode[] = []
  const add = (parent: string | null, label: string, extra: Partial<SiteSurveyNode> = {}) => {
    const r = addSurveyNode(nodes, parent, { label, ...extra })
    nodes = r.nodes
    return r.node.id
  }
  const video = add(null, 'Vidéosurveillance')
  const rdc = add(video, 'RDC')
  add(rdc, 'Hall', { article_id: 5, quantity: 3 })
  add(video, 'Enregistreur', { article_id: 9 })
  const fire = add(null, 'Incendie')
  add(fire, 'Câblage', { quantity: 150, unit: 'm' })
  add(null, 'Idée')
  add(null, "Main d'œuvre", { quantity: 2 })
  return nodes
}

describe('carte de visite de chantier', () => {
  it('donne les sections du devis comme l’API : chemin des branches, Divers sous le centre', () => {
    const sections = surveySections(tree())
    expect(sections.map((s) => s.title)).toEqual(['Vidéosurveillance — RDC', 'Vidéosurveillance', 'Incendie', 'Divers'])
    expect(sections[0]?.lines.map((l) => l.label)).toEqual(['Hall'])
    expect(surveyItemCount(tree())).toBe(4)
  })

  it('ajoute, déplace, ordonne et supprime des nœuds ; la couleur suit la branche', () => {
    let nodes = tree()
    const video = nodes.find((n) => n.label === 'Vidéosurveillance')!
    const rdc = nodes.find((n) => n.label === 'RDC')!
    expect(rdc.color).toBe(video.color)

    // Pas de déplacement dans sa propre branche
    expect(moveSurveyNode(nodes, video.id, rdc.id)).toBe(nodes)
    nodes = moveSurveyNode(nodes, rdc.id, null)
    expect(nodes.find((n) => n.id === rdc.id)?.parent_id).toBeNull()

    const top = () => nodes.filter((n) => n.parent_id === null).sort((a, b) => a.position - b.position).map((n) => n.label)
    nodes = shiftSurveyNode(nodes, rdc.id, -1)
    expect(top().slice(-2)).toEqual(['RDC', "Main d'œuvre"])

    nodes = updateSurveyNode(nodes, rdc.id, { label: 'Rez-de-chaussée' })
    nodes = removeSurveyNode(nodes, rdc.id)
    expect(nodes.some((n) => n.label === 'Hall' || n.label === 'Rez-de-chaussée')).toBe(false)
  })

  it('répartit les branches à droite et à gauche et place les enfants sous leur parent', () => {
    const nodes = tree()
    const layout = layoutMindmap(nodes, { row: 50, column: 100, rootGap: 120 })
    const at = (label: string) => layout.placements.find((p) => p.id === nodes.find((n) => n.label === label)!.id)!
    expect(at('Vidéosurveillance').side).toBe(1)
    expect(at('Incendie').side).toBe(-1)
    expect(at('Hall').x).toBe(120 + 2 * 100)
    expect(at('Câblage').x).toBe(-120 - 100)
    expect(layout.edges).toHaveLength(nodes.length)

    const folded = layoutMindmap(nodes, { collapsed: new Set([at('Vidéosurveillance').id]) })
    expect(folded.placements).toHaveLength(nodes.length - 3)
    expect(folded.placements.find((p) => p.id === at('Vidéosurveillance').id)?.hidden).toBe(3)
  })

  it('prépare la carte à envoyer : sans fiches d’articles, prospect seulement sans client', () => {
    const survey = { ...newSiteSurveyDraft('Selany', new Date(2026, 11, 3)), nodes: tree() }
    survey.nodes[0] = { ...survey.nodes[0]!, article: { id: 1, designation: 'x', reference: null, unit: null } }
    expect(survey.visited_at).toBe('2026-12-03')
    const payload = siteSurveyPayload(survey)
    expect('article' in payload.nodes[0]!).toBe(false)
    expect(payload.prospect).toEqual(survey.prospect)
    expect(siteSurveyPayload({ ...survey, client_id: 3 }).prospect).toBeNull()
  })

  it('appelle les routes par uuid', async () => {
    const fetch = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ data: { id: 1 } }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    const api = createApiClient({ baseUrl: 'https://api.test/api', storage: { get: () => 't', set: () => {} }, fetch })
    await api.siteSurveys.save('u-1', { title: 'A', nodes: [] })
    await api.siteSurveys.quote('u-1')
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/site-surveys/u-1')
    expect(fetch.mock.calls[0]?.[1]?.method).toBe('PUT')
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/site-surveys/u-1/quote')
  })
})
