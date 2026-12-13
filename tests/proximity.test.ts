import { describe, expect, it } from 'vitest'
import { distanceMeters, formatDistance, proximityCheck, proximityMessage, type NearbyPlace } from '../src/index.js'

const place = (over: Partial<NearbyPlace> = {}): NearbyPlace => ({
  key: 'project-1',
  type: 'project',
  id: 1,
  name: 'Siège Soleya',
  address: null,
  latitude: 14.6937,
  longitude: -17.4441,
  count: 2,
  items: [
    { kind: 'task', id: 1, title: 'Poser les caméras', detail: 'En cours' },
    { kind: 'task', id: 2, title: 'Tirer les câbles', detail: 'À faire' },
  ],
  ...over,
})
// ~0,001° de latitude ≈ 111 m
const at = (dLat: number, accuracy = 10) => ({ latitude: 14.6937 + dLat, longitude: -17.4441, accuracy })

describe('rappels de proximité', () => {
  it('mesure les distances', () => {
    expect(distanceMeters({ latitude: 0, longitude: 0 }, { latitude: 0.001, longitude: 0 })).toBeCloseTo(111.2, 0)
    expect(formatDistance(123)).toBe('120 m')
    expect(formatDistance(1430)).toBe('1,4 km')
  })

  it('prévient une fois en entrant, pas en restant, puis après être nettement sorti et le délai passé', () => {
    const places = [place()]
    const opts = { radius: 300, cooldownMs: 3600_000 }
    let r = proximityCheck(at(0.01), places, {}, opts, 0)
    expect(r.notify).toHaveLength(0)
    r = proximityCheck(at(0.002), places, r.state, opts, 1000)
    expect(r.notify.map((n) => n.place.key)).toEqual(['project-1'])
    r = proximityCheck(at(0.001), places, r.state, opts, 2000)
    expect(r.notify).toHaveLength(0)
    // Légèrement dehors (moins de 1,5 × rayon) : toujours « dedans »
    r = proximityCheck(at(0.0035), places, r.state, opts, 3000)
    expect(r.state['project-1']!.inside).toBe(true)
    // Sorti puis revenu trop tôt : rien
    r = proximityCheck(at(0.01), places, r.state, opts, 4000)
    r = proximityCheck(at(0), places, r.state, opts, 5000)
    expect(r.notify).toHaveLength(0)
    // Sorti puis revenu après le délai
    r = proximityCheck(at(0.01), places, r.state, opts, 3600_000)
    r = proximityCheck(at(0), places, r.state, opts, 3700_000)
    expect(r.notify).toHaveLength(1)
  })

  it('ignore les positions imprécises, les lieux sans position ou sans rien à faire', () => {
    const places = [place(), place({ key: 'provider-2', latitude: null, longitude: null }), place({ key: 'project-3', count: 0, items: [] })]
    expect(proximityCheck(at(0, 900), places, {}, { radius: 300 }).notify).toHaveLength(0)
    expect(proximityCheck(at(0), places, {}, { radius: 300 }).notify.map((n) => n.place.key)).toEqual(['project-1'])
  })

  it('rédige les notifications', () => {
    expect(proximityMessage(place(), 120)).toEqual({
      title: 'Chantier à proximité (120 m) : Siège Soleya',
      body: '2 tâches en cours : Poser les caméras, Tirer les câbles',
    })
    const provider = place({
      key: 'provider-3', type: 'provider', name: 'Électro Dakar', count: 5,
      items: [
        { kind: 'purchase', id: 1, title: 'BC-2026-0004 – Réassort', detail: '' },
        { kind: 'article', id: 2, title: 'Détecteur optique', detail: '' },
        { kind: 'article', id: 3, title: 'Sirène', detail: '' },
        { kind: 'article', id: 4, title: 'Câble', detail: '' },
        { kind: 'article', id: 5, title: 'Batterie', detail: '' },
      ],
    })
    expect(proximityMessage(provider).body).toBe('À acheter — 1 commande en cours, 4 articles en stock bas : BC-2026-0004 – Réassort, Détecteur optique, Sirène et 2 autres')
  })
})
