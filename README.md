# Radar Enchères Auto

App web installable (PWA) qui affiche chaque matin le top 10 des bonnes affaires auto repérées sur Interenchères. Lecture seule : aucune enchère n'est placée.

## Contenu

- `index.html` : l'app (fiches avec photo, tri, jours précédents, chat avec Claude).
- `manifest.webmanifest`, `sw.js`, `icons/` : installation sur l'écran d'accueil et mode hors ligne.
- `data/reports/AAAA-MM-JJ.json` : un rapport par jour ; `data/reports/index.json` liste les jours.
- `data/photos/<id du lot>.jpg` : photo principale de chaque voiture.
- `api/chat.js` : fonction Vercel qui relaie le chat vers l'API Claude.

Le rapport du matin ajoute un fichier dans `data/` et le pousse sur `main` ; Vercel redéploie tout seul.

## En ligne

Publiée avec GitHub Pages : https://heysiw.github.io/radar-encheres-auto/ . Sur GitHub Pages, le chat appelle directement l'API Claude avec la clé que tu colles une fois dans l'app (gardée uniquement sur ton téléphone).

## Option : mise en ligne sur Vercel

1. Crée un compte sur vercel.com avec ton compte GitHub.
2. « Add New… > Project », importe ce dépôt, garde les réglages par défaut, puis « Deploy ».
3. Dans « Settings > Environment Variables », ajoute :
   - `ANTHROPIC_API_KEY` : ta clé API (console.anthropic.com > API Keys) ;
   - `APP_CODE` : un code de ton choix, demandé par l'app la première fois que tu ouvres le chat.
4. Redéploie (« Deployments > … > Redeploy »).

## Installer sur le téléphone

- iPhone (Safari) : ouvre l'adresse Vercel, Partager > « Sur l'écran d'accueil ».
- Android (Chrome) : menu ⋮ > « Installer l'application ».
