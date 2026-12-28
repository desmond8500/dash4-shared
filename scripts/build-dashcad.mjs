// Construit dist/dashcad : DashCAD d'origine (dashcad/DashCAD.html, non modifié) + pont Dash4 (dashcad/bridge.js).
// Le pont est ajouté à la fin du document, après les scripts de DashCAD. Copier ensuite dist/dashcad dans
// dash4-api/public/dashcad (pour le web) ; dash4-mobile le copie lui-même depuis node_modules.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'dist', 'dashcad')
const html = readFileSync(join(root, 'dashcad', 'DashCAD.html'), 'utf8')
const end = html.lastIndexOf('</html>')
if (end < 0) throw new Error('DashCAD.html : balise </html> introuvable')
const version = (/<title>[^<]*?(\d+\.\d+\.\d+)/.exec(html) || [])[1] || 'inconnue'
mkdirSync(out, { recursive: true })
writeFileSync(join(out, 'index.html'), `${html.slice(0, end)}<script src="bridge.js"></script>\n${html.slice(end)}`)
copyFileSync(join(root, 'dashcad', 'bridge.js'), join(out, 'bridge.js'))
writeFileSync(join(out, 'version.json'), JSON.stringify({ dashcad: version }) + '\n')
console.log(`DashCAD ${version} → dist/dashcad`)
