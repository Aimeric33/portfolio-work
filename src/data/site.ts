// Toutes les infos personnelles du site sont ici : modifie ce fichier en premier.
export const site = {
  firstName: 'Aimeric',
  lastName: 'Marchau',
  get name() {
    return `${this.firstName} ${this.lastName}`;
  },
  role: 'Designer & développeur créatif',
  description:
    "Portfolio d'Aimeric Marchau, designer et développeur créatif : identités, sites web et expériences animées.",
  tagline: 'Je conçois des marques et des sites qui ne passent pas inaperçus.',
  location: 'France',
  year: 2026,

  hero: {
    greeting: 'Salut !',
    // Ligne 1 : prend toute la largeur. Ligne 2 : plus courte, calée à droite.
    lines: ['Aimeric Marchau', 'Développeur.'],
    // Mets ta photo dans public/images/ puis renseigne son chemin ici,
    // par exemple '/images/portrait.jpg'. Sans image, un fond provisoire s'affiche.
    image: '/images/portrait.webp' as string | undefined,
    imageAlt: 'Portrait d’Aimeric Marchau',
  },

  info: [
    { label: 'Services', value: 'Direction artistique, design web & développement créatif' },
    { label: 'Expérience', value: '5+ ans' },
    { label: 'Basé à', value: 'France — travaille partout' },
    { label: 'Disponibilité', value: 'Ouvert aux projets dès janvier', live: true },
  ],

  statement:
    "Je crée des identités et des sites qui donnent envie de s'arrêter. Du premier croquis à la dernière ligne de code, chaque détail sert une idée claire : rendre ta marque impossible à oublier.",
  about:
    "Designer et développeur, je travaille avec des marques, des studios et des indépendants qui veulent sortir du lot. Je m'occupe de la stratégie visuelle, du design et du développement, pour que l'idée de départ reste intacte jusqu'à la mise en ligne.",

  email: 'hello@example.com',
  // Laisse vide ('') pour ne pas afficher de téléphone dans le footer.
  phone: '06 00 00 00 00',
  socials: [
    { label: 'LinkedIn', handle: '@ton-profil', href: 'https://www.linkedin.com/' },
  ],
};
