// Vérification de DashCAD + pont dans Chromium (Playwright) : node tests/dashcad.check.cjs (après npm run build).
const assert = require('assert');
const path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require(`${process.env.NODE_PATH || '/opt/node22/lib/node_modules'}/playwright`)); }
(async () => {
  const { spawn } = require('child_process');
  const root = path.join(__dirname, '..');
  const srv = spawn('python3', ['-m', 'http.server', '8765'], { cwd: root, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch(); const p = await b.newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  p.on('dialog', d => { errors.push('dialog: ' + d.message()); d.dismiss(); });
  await p.goto('http://localhost:8765/tests/dashcad.host.html');
  await p.waitForFunction(() => got.some(m => m.type === 'opened'), null, { timeout: 30000 });
  const fr = p.frames().find(f => f.url().includes('/dist/dashcad/'));
  fr.on && 0;
  const s1 = await fr.evaluate(() => ({ n: data.length, name: docname.textContent, state: document.getElementById('dash4State').textContent }));
  console.log('ouvert', s1);
  // ajoute une caméra et une ligne
  await fr.evaluate(() => { saveState(); data.push({ t: 5, p: [2, 2, 45, 75, 3], layer: 2 }); data.push({ t: 1, p: [0, 0, 10, 0], layer: 1, wall: true }); ui(); });
  console.log('dirty?', await p.evaluate(() => got.some(m => m.type === 'dirty')), await fr.evaluate(() => document.getElementById('dash4State').textContent));
  // lien équipement
  await fr.evaluate(() => { selected.clear(); selected.add(0); openCard(); });
  await fr.click('#dash4Pick');
  await p.waitForTimeout(300);
  console.log('attrs', await fr.evaluate(() => data[0].attrs), await fr.textContent('#dash4LinkName'));
  await fr.evaluate(() => card.close());
  await fr.click('#dash4Save');
  await p.waitForFunction(() => got.some(m => m.type === 'save'), null, { timeout: 30000 });
  const save = await p.evaluate(() => { const m = got.find(m => m.type === 'save'); return { docLen: m.doc.length, name: m.name, render: m.render && { w: m.render.width, h: m.render.height, len: m.render.url.length, head: m.render.url.slice(0, 23) }, markers: m.markers }; });
  console.log('save', JSON.stringify(save));
  await p.waitForTimeout(200);
  console.log('état', await fr.textContent('#dash4State'));
  // réouverture du doc enregistré
  const doc = await p.evaluate(() => got.find(m => m.type === 'save').doc);
  const r = await p.evaluate(() => { const m = got.find(m => m.type === 'save'); return m.render.url; });
  assert.ok(r.startsWith('data:image/jpeg;base64,'));
  await p.evaluate((doc) => { got.length = 0; f.contentWindow.postMessage({ dash4: 1, type: 'open', doc, name: 'Plan RDC bis', readOnly: true, equipment: [{ id: 7, label: 'CAM-ENTREE' }] }, location.origin); }, doc);
  await p.waitForFunction(() => got.some(m => m.type === 'opened'));
  console.log('réouvert', await fr.evaluate(() => ({ n: data.length, guard: planGuard, saveHidden: document.getElementById('dash4Save').hidden, state: document.getElementById('dash4State').textContent, attrs: data[0].attrs })));
  assert.deepEqual(errors, [], 'aucune erreur ni boîte de dialogue');
  const re = await fr.evaluate(() => ({ n: data.length, guard: planGuard, attrs: data[0].attrs }));
  assert.equal(re.n, 2); assert.equal(re.guard, true); assert.equal(re.attrs.equipment, '7');
  console.log('✓ DashCAD : ouverture, lien d’équipement, enregistrement, réouverture en lecture seule');
  await b.close(); srv.kill();
})().catch(e => { console.error(e); process.exit(1); });
