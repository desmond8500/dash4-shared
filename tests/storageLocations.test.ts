import { describe, expect, it } from 'vitest'
import { filterLocationTree, locationDescendantIds, locationLabel, possibleParents } from '../src/index.js'

const L = (id: number, parent_id: number | null, path: string, code: string | null = null) => ({ id, parent_id, path, code, name: path.split(' › ').pop()! })
const tree = [L(1, null, 'Magasin'), L(2, 1, 'Magasin › Armoire A', 'AA'), L(3, 2, 'Magasin › Armoire A › Étagère 1'), L(4, 1, 'Magasin › Armoire B'), L(5, null, 'Camion')]

describe('emplacements imbriqués', () => {
  it('trouve les sous-emplacements et exclut les parents impossibles', () => {
    expect(locationDescendantIds(tree, 1).sort()).toEqual([1, 2, 3, 4])
    expect(possibleParents(tree, 2).map((l) => l.id)).toEqual([1, 4, 5])
    expect(possibleParents(tree, null)).toHaveLength(5)
  })

  it('filtre en gardant les parents, et affiche le chemin', () => {
    expect(filterLocationTree(tree, 'étagère').map((l) => l.id)).toEqual([1, 2, 3])
    expect(filterLocationTree(tree, 'aa').map((l) => l.id)).toEqual([1, 2])
    expect(locationLabel(tree[2])).toBe('Magasin › Armoire A › Étagère 1')
    expect(locationLabel({ name: 'Ancien' })).toBe('Ancien')
  })
})
