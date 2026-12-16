// Toutes les infos personnelles du site sont ici : modifie ce fichier en premier.
export const site = {
  firstName: 'Aimeric',
  lastName: 'Marchau',
  get name() {
    return `${this.firstName} ${this.lastName}`;
  },
  role: 'Développeur front-end à l’œil design',
  description:
    "Portfolio d'Aimeric Marchau, développeur front-end : des sites au code soigné, pensés avec un œil design et construits pour ceux qui les utilisent.",
  tagline: 'Développeur web fullstack, attentif à chaque détail, du pixel à la base de données.',
  location: 'Bordeaux',
  year: 2026,

  hero: {
    greeting: 'Hello World !',
    // Ligne 1 : prend toute la largeur. Ligne 2 : plus courte, calée à droite.
    lines: ['Aimeric Marchau', 'Développeur.'],
    // Mets ta photo dans public/images/ puis renseigne son chemin ici,
    // par exemple '/images/portrait.jpg'. Sans image, un fond provisoire s'affiche.
    image: '/images/portrait.webp' as string | undefined,
    imageAlt: 'Portrait d’Aimeric Marchau',
  },

  // Dans les valeurs, \n force un retour à la ligne
  info: [
    { label: 'Expertise', value: 'Développement fullstack, intégration soignée & UX' },
    { label: 'Expérience', value: '+4 ans' },
    { label: 'Basé à', value: 'Bordeaux et alentours,\nou en remote' },
    { label: 'Recherche', value: 'CDI dès que possible' },
  ],

  statement:
    "J'écris un code propre et durable avec un œil de designer pour un site qui répond aux enjeux business.",
  about:
    "Développeur avec une vraie sensibilité design, je fais le pont entre la maquette et la mise en ligne. Performances, accessibilité, finitions, micro-interactions : je soigne ce qu'on voit autant que ce qu'on ne voit pas, en me mettant toujours à la place des utilisateurs. Je cherche aujourd'hui un CDI dans une équipe qui partage ce souci du détail.",

  // Section « Stack » de la home : 3 cards affichées sur une ligne
  stack: [
    {
      label: 'Front-end',
      title: 'Interfaces & intégration',
      text: 'Des interfaces fidèles à la maquette, rapides et accessibles, avec des animations qui servent le propos.',
      tools: ['HTML / CSS', 'Tailwind', 'JavaScript', 'React', 'Astro', 'GSAP', 'Jquery'],
    },
    {
      label: 'Back-end & contenu',
      title: 'CMS & données',
      text: 'Des contenus faciles à mettre à jour pour le client, et des données bien structurées derrière.',
      tools: ['Webflow', 'Ruby on Rails', 'Webhooks', 'REST / API', 'PostgreSQL'],
    },
    {
      label: 'Outils & mise en ligne',
      title: 'Qualité & déploiement',
      text: 'Un code versionné, un build propre et une mise en ligne maîtrisée, du premier commit à la prod.',
      tools: ['Git', 'IA Générative', 'Figma', 'Jira', 'Cloudflare', 'Supabase'],
    },
  ],

  email: 'marchauaimeric@gmail.com',
  // Laisse vide ('') pour ne pas afficher de téléphone dans le footer.
  phone: '06 49 29 27 79',
  socials: [
    { label: 'LinkedIn', handle: '@aimeric-marchau', href: 'https://www.linkedin.com/in/aimeric-marchau/' },
  ],
};
