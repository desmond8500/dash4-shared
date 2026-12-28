# DashCAD dans Dash4

- `DashCAD.html` : DashCAD tel qu'il est livré (version 0.9.17), **jamais modifié ici**.
- `bridge.js` : pont Dash4 (ouvrir un plan, enregistrer dans Dash4, lier un symbole à un équipement du chantier). Il ne fait
  qu'utiliser les fonctions de DashCAD : `loadProject`, `planSnapshot`, `composePaper`, `openCard`, `queueBackup`…
- `npm run build` produit `dist/dashcad/index.html` (DashCAD + `<script src="bridge.js">` à la fin) et `dist/dashcad/bridge.js`.

## Où il sert

- **Web** : `dash4-web` ouvre `https://api.dash4.yonkou.info/dashcad/index.html` dans une iframe (l'API sert DashCAD avec ses
  propres en-têtes : la politique de sécurité du site web interdit les scripts dans la page, que DashCAD utilise).
  Après une nouvelle version : `npm run dashcad:copy -- ../dash4-api/public/dashcad`, puis commit dans dash4-api.
- **Mobile** : `dash4-mobile` copie `node_modules/@dash4/shared/dist/dashcad` dans `public/dashcad` à chaque construction
  (hors ligne, dans l'APK).

## Nouvelle version de DashCAD

1. Remplacer `DashCAD.html` par le nouveau fichier.
2. Vérifier que les fonctions utilisées par `bridge.js` existent encore (le test `node tests/dashcad.check.cjs` ouvre DashCAD,
   ajoute une caméra, la lie à un équipement, enregistre et rouvre le plan).
3. Monter la version du paquet, pousser, puis mettre à jour dash4-web, dash4-mobile et `dash4-api/public/dashcad`.

## Messages

Voir `src/dashcad.ts` (types `DashcadToHost`, `HostToDashcad`) et l'en-tête de `bridge.js`.
