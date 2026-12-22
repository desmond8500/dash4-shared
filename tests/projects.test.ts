import { describe, expect, it } from 'vitest'
import { parentProjectOptions } from '../src'

describe('sous-projets', () => {
  const projects = [
    { id: 1, parent_id: null },
    { id: 2, parent_id: 1 },
    { id: 3, parent_id: null },
  ]

  it('ne propose comme parent que les projets principaux, sauf lui-même', () => {
    expect(parentProjectOptions(projects).map((p) => p.id)).toEqual([1, 3])
    expect(parentProjectOptions(projects, { id: 3, children_count: 0 }).map((p) => p.id)).toEqual([1])
  })

  it('aucun parent pour un projet qui a déjà des sous-projets', () => {
    expect(parentProjectOptions(projects, { id: 1, children_count: 1 })).toEqual([])
  })
})
