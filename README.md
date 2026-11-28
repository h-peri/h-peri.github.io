# 📸 Studio de Peri — portfolio

Portfolio en pixel art (studio photo de nuit, néons, grunge), fait avec [Astro](https://astro.build) et publié sur GitHub Pages : **https://h-peri.github.io**

## Modifier les textes

Tout est dans **`src/data/profile.js`** : bio, passions, compétences, projets vedettes, vinyles, contacts, boutons. Chaque texte existe en `fr` et en `en`.

- **Ajouter un projet vedette** : copie un bloc `{ ... }` dans `featured`, change le titre, la description, l'image (mets-la dans `public/images/`) et le lien.
- **Ajouter un vinyle** : copie un bloc dans `vinyls` (les 4 premiers apparaissent sur l'étagère, tous sont dans le panneau).
- **Couleurs du site** : en haut de `src/styles/global.css`.

Les dépôts GitHub publics (sans forks ni archivés) apparaissent **tout seuls** : le site est reconstruit à chaque push et chaque nuit.

## Commandes

```bash
npm install       # une seule fois
npm run dev       # site en local sur http://localhost:4321
npm run build     # vérifie que tout compile (résultat dans dist/)
npm run preview   # affiche la version finale en local
```

## Où est quoi

| Fichier | Rôle |
| --- | --- |
| `src/data/profile.js` | tous les textes |
| `src/components/Scene.astro` | la scène pixel art et ses objets cliquables |
| `src/components/Panels.astro` | les fenêtres qui s'ouvrent |
| `src/scripts/sound.js` | sons générés dans le navigateur |
| `src/lib/github.js` | lecture des dépôts GitHub |
| `.github/workflows/deploy.yml` | build + publication automatique |
