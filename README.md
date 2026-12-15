# Portfolio — Astro + GSAP + Lenis

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # site statique dans dist/
```

## Déployer (Cloudflare Workers)

Le site est servi comme assets statiques par un Worker (config dans `wrangler.jsonc`).

```bash
npx wrangler login   # une seule fois
npm run deploy       # build + mise en ligne
```

Pense à mettre ton vrai domaine dans `site` (`astro.config.mjs`) et, pour un
domaine perso, à décommenter `routes` dans `wrangler.jsonc`.

## Où modifier quoi

| Quoi | Fichier |
|---|---|
| Nom, textes, infos, email, réseaux | `src/data/site.ts` |
| Projets (un fichier Markdown par projet) | `src/content/projects/*.md` |
| Couleurs, polices, marges | variables en haut de `src/styles/global.css` |
| Toutes les animations | `src/scripts/main.ts` |
| Sections de l'accueil | `src/components/` |

Pour mettre une vraie image à un projet : place-la dans `public/projects/`
et ajoute `cover: "/projects/mon-image.jpg"` dans le Markdown du projet.
Sans `cover`, un dégradé provisoire aux couleurs `colors` est affiché.

## Polices

Les deux polices sont des fichiers variables dans `public/fonts/` :

- **BDO Grotesk** (`BDOGrotesk-VF.ttf`, graisses 300 à 900) : titres et texte
- **Geist Mono** (`GeistMono[wght].ttf`, graisses 100 à 900) : libellés

Elles sont déclarées en haut de `src/styles/global.css`. Geist (sans, via npm)
sert de police de secours pendant le chargement.

## Animations

- Écran de chargement avec compteur (premier chargement seulement)
- Scroll fluide (Lenis) synchronisé avec ScrollTrigger
- Grand nom révélé lettre par lettre, qui s'écarte au scroll
- Textes révélés ligne par ligne (SplitText), phrase qui s'allume mot par mot
- Aperçu de projet qui suit la souris, avec inclinaison selon la vitesse
- Curseur personnalisé, boutons magnétiques
- Menu plein écran, header qui se cache en descendant
- Texte géant du footer qui défile au scroll
- Transitions entre pages (Astro ClientRouter)

Les animations sont désactivées si le système demande moins de mouvement
(`prefers-reduced-motion`).
