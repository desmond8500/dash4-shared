// Copie dist/dashcad (DashCAD + pont) dans un dossier : `npm run dashcad:copy -- ../dash4-api/public/dashcad`.
// Le fichier .htaccess du dossier cible (en-têtes de l'API) est gardé.
import { cpSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const target = process.argv[2]
if (!target) throw new Error('Dossier cible manquant : npm run dashcad:copy -- <dossier>')
const source = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'dashcad')
if (!existsSync(join(source, 'index.html'))) throw new Error('dist/dashcad absent : lancer npm run build')
cpSync(source, resolve(target), { recursive: true })
console.log(`DashCAD copié dans ${resolve(target)}`)
