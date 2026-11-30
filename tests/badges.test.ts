import { describe, expect, it } from 'vitest'
import {
  badgeCardSize, badgeFieldLabel, badgeFieldValue, clampElement, formatBadgeNumber, guessColumn, looksLikeHeader, moveElement,
  newBadgeElement, nextElementId, parseBadgeList, parseSpreadsheet, ptToMm, resizeElement, rowsToHolders, snap,
} from '../src'

describe('import des badges', () => {
  it('lit une liste collée depuis un tableur', () => {
    const { badges, unknownColumns } = parseBadgeList('Prénom;Nom;Fonction;Matricule;Validité;Remarque\nAwa;Ndiaye;Directrice;M-001;31/12/2027;x\n"Moussa";"Diop; fils";;M-002;;\n;;;;;')
    expect(badges).toEqual([
      { firstname: 'Awa', lastname: 'Ndiaye', job_title: 'Directrice', employee_number: 'M-001', valid_until: '2027-12-31' },
      { firstname: 'Moussa', lastname: 'Diop; fils', employee_number: 'M-002' },
    ])
    expect(unknownColumns).toEqual(['remarque'])
  })

  it('accepte les tabulations et les en-têtes en anglais', () => {
    expect(parseBadgeList('firstname\tlastname\nFatou\tSall').badges).toEqual([{ firstname: 'Fatou', lastname: 'Sall' }])
  })
})

describe('mise en page libre des badges', () => {
  const card = badgeCardSize('landscape')

  it('donne la taille de la carte CR80 selon l’orientation', () => {
    expect(badgeCardSize('landscape')).toEqual({ w: 85.6, h: 54 })
    expect(badgeCardSize('portrait')).toEqual({ w: 54, h: 85.6 })
  })

  it('remplit les champs comme le PDF', () => {
    const src = { firstname: 'Awa', lastname: 'Ndiaye', valid_until: '2027-06-30', company: ' CBAO ', number: 'C-0001' }
    expect(badgeFieldValue('full_name', src)).toBe('Awa NDIAYE')
    expect(badgeFieldValue('lastname', src)).toBe('NDIAYE')
    expect(badgeFieldValue('valid_until', src)).toBe('30/06/2027')
    expect(badgeFieldValue('company', src)).toBe('CBAO')
    expect(badgeFieldValue('number', src)).toBe('C-0001')
    expect(badgeFieldValue('job_title', src)).toBe('')
    expect(badgeFieldValue(undefined, src)).toBe('')
    expect(badgeFieldLabel('employee_number')).toBe('Matricule')
  })

  it('numérote comme l’API', () => {
    const at = new Date(2026, 10, 30)
    expect(formatBadgeNumber('CBAO-{####}', 7, at)).toBe('CBAO-0007')
    expect(formatBadgeNumber('{YYYY}-{###}', 12, at)).toBe('2026-012')
    expect(formatBadgeNumber('V{YY}-', 3, at)).toBe('V26-3')
    expect(formatBadgeNumber('{##}', 123, at)).toBe('123')
  })

  it('crée des éléments au centre avec des réglages par défaut, sans doublon d’identifiant', () => {
    const field = newBadgeElement('field', card, [{ id: 'field-1' }], { text: '#222222' })
    expect(field).toMatchObject({ id: 'field-2', type: 'field', field: 'full_name', x: 22.8, y: 24, w: 40, h: 6, color: '#222222' })
    expect(newBadgeElement('shape', card, [], { primary: '#0f766e' })).toMatchObject({ x: 0, y: 0, w: 85.6, background: '#0f766e' })
    expect(newBadgeElement('photo', card, [])).toMatchObject({ w: 21, h: 28 })
    expect(nextElementId('text', [{ id: 'text-1' }, { id: 'text-2' }])).toBe('text-3')
  })

  it('déplace sur la grille de 0,5 mm sans sortir de la carte', () => {
    const el = { id: 'a', type: 'text' as const, x: 10, y: 10, w: 20, h: 5 }
    expect(moveElement(el, 1.26, -0.74, card)).toMatchObject({ x: 11.5, y: 9.5 })
    expect(moveElement(el, 200, 200, card)).toMatchObject({ x: 83.6, y: 52 })
    expect(moveElement(el, -200, -200, card)).toMatchObject({ x: -18, y: -3 })
    expect(moveElement(el, 0.33, 0, card, 0)).toMatchObject({ x: 10.3 })
    expect(snap(12.74)).toBe(12.5)
  })

  it('redimensionne, en gardant les proportions d’une photo si demandé', () => {
    const photo = { id: 'p', type: 'photo' as const, x: 3, y: 13, w: 21, h: 28 }
    expect(resizeElement(photo, 3, 0, card, 0.5, true)).toMatchObject({ w: 24, h: 32 })
    expect(resizeElement(photo, -50, -50, card)).toMatchObject({ w: 1, h: 1 })
    expect(clampElement({ ...photo, w: 0.2, x: 3.04 }, card)).toMatchObject({ w: 1, x: 3 })
    expect(ptToMm(72)).toBeCloseTo(25.4)
  })
})

describe('import d’une liste de personnes', () => {
  it('lit un collage Excel (tabulations), un CSV ; et un CSV à virgules avec guillemets', () => {
    expect(parseSpreadsheet('Nom\tPrénom\nDiop\tAwa\n\n')).toEqual([['Nom', 'Prénom'], ['Diop', 'Awa']])
    expect(parseSpreadsheet('Nom;Prénom\r\nDiop;Awa')).toEqual([['Nom', 'Prénom'], ['Diop', 'Awa']])
    expect(parseSpreadsheet('Nom,Fonction\n"Sall, Fatou","Cheffe ""chantier"""')).toEqual([['Nom', 'Fonction'], ['Sall, Fatou', 'Cheffe "chantier"']])
    expect(parseSpreadsheet('  \n')).toEqual([])
  })

  it('devine les colonnes d’après leur titre', () => {
    expect(['Prénom', 'NOM', 'N° matricule', 'Poste', 'Service', 'Direction', 'Entreprise', 'Tél.', 'E-mail', 'Groupe sanguin', "Personne à prévenir en cas d'urgence", 'Autre 1', 'Autre 2', 'Remarques', 'Âge'].map(guessColumn))
      .toEqual(['firstname', 'lastname', 'employee_number', 'job_title', 'department', 'division', 'company_name', 'phone', 'email', 'blood_group', 'emergency_contact', 'extra_1', 'extra_2', 'notes', 'ignore'])
    expect(looksLikeHeader(['Nom', 'Prénom', 'X'])).toBe(true)
    expect(looksLikeHeader(['Diop', 'Awa'])).toBe(false)
  })

  it('transforme les lignes en personnes ; sans nom, la ligne est signalée', () => {
    const { holders, errors } = rowsToHolders(
      [['Diop', 'Awa', 'M-1'], ['', 'Moussa', ''], ['', '', ''], ['Sall', '', 'M-3']],
      ['lastname', 'firstname', 'employee_number'],
    )
    expect(holders).toEqual([{ lastname: 'Diop', firstname: 'Awa', employee_number: 'M-1' }, { lastname: 'Sall', employee_number: 'M-3' }])
    expect(errors).toEqual(['Ligne 2 : nom manquant (Moussa).'])
    expect(rowsToHolders([['Ba', 'Jean', 'Pierre']], ['lastname', 'firstname', 'firstname']).holders).toEqual([{ lastname: 'Ba', firstname: 'Jean Pierre' }])
  })
})
