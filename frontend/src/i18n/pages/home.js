// i18n/pages/home.js
// Textes fixes — Accueil (pages/Home.jsx), bandeau d'accueil (Hero) et bandeau des pages intérieures (HeroPage). Français et anglais côte à côte (mêmes clés), pour la relecture.

export default {
  fr: {
    // ── Bandeau d'accueil (Hero)
    hero: {
      title: 'Une expérience unique de volontariat international',
      lead: "Nous sommes une association d'intérêt général composée de professionnels qualifiés et diplomés qui agissent pour la préservation de l'environnement et le développement territorial à travers des actions de solidarité internationale.",
      cta: 'Partir en mission →',
    },
    // ── Bandeau des pages intérieures (HeroPage) : prix des missions
    heroPage: {
      priceFrom: 'À partir de {price} €',
    },
    // ── Types de missions (contenu fixe)
    missionTypes: {
      discover: 'Découvrir →',
      individuel: {
        title: 'Partir en mission individuel',
        description: 'Partez seul, à deux ou à plusieurs et participez à des projets concrets de préservation de la biodiversité aux côtés des communautés locales et des acteurs de terrain.',
        badge: 'Volontariat individuel',
        duration: '10 jours à 4 semaines',
      },
      serviceCivique: {
        title: "Effectuer un service civique à l'international",
        description: "Une expérience engagée pour les 16-25 ans qui permet de développer de nouvelles compétences tout en agissant pour l'environnement et la solidarité internationale.",
        badge: 'Service civique',
        duration: '3 à 12 mois',
      },
      groupeJeunes: {
        title: 'Rejoindre un chantier solidaire jeunes',
        description: 'Des missions solidaires conçues pour les établissements scolaires, MJC et associations souhaitant vivre une aventure collective porteuse de sens.',
        badge: 'Groupe jeunes',
        duration: '10 jours à 3 semaines',
      },
      congeSolidaire: {
        title: 'Partir en congé de solidarité',
        description: 'Donnez du sens à vos congés en vivant une expérience solidaire unique, au service de la biodiversité et des communautés locales.',
        badge: 'Congé de solidarité',
        duration: '10 jours à 4 semaines',
      },
    },
    // ── Sections de la page
    missions: {
      title: 'Nos missions',
      subtitle: "Parce que chaque parcours est unique, nous proposons différentes formes d'engagement adaptées à vos envies et à vos disponibilités.",
      cta: 'Voir toutes les missions →',
    },
    testimonials: {
      title: 'Ils racontent leur aventure',
      subtitle: "Découvrez les retours d'expérience de nos volontaires engagés à nos côtés sur le terrain.",
      cta: 'Voir tous les témoignages →',
      share: 'Vous êtes partis en mission ? Racontez-nous →',
      modalTitle: 'Partager votre témoignage',
    },
    actions: {
      title: 'Des actions concrètes au cœur des territoires',
      subtitle: 'Depuis plus de 20 ans, nous menons des projets en faveur des Objectifs de Développement Durable (ODD), un cadre international regroupant 17 objectifs fixés par les Nations Unies.',
      cta: 'Voir toutes les actions →',
    },
    media: {
      title: 'Actualités & Médias',
      subtitle: 'Suivez la vie de Sens Solidaires à travers nos événements, nos projets, nos interventions dans les médias et nos actions de sensibilisation.',
      cta: 'Voir toutes les actualités →',
    },
    partners: {
      title: 'Ils nous font confiance',
      subtitle: "Collectivités, institutions et associations s'engagent à nos côtés pour construire un monde plus solidaire.",
      cta: 'En savoir plus sur nous →',
      logoAlt: 'Logo de {name}',
    },
  },
  en: {
    hero: {
      title: 'A unique international volunteering experience',
      lead: 'We are a public-interest organisation made up of qualified professionals who work to protect the environment and support local development through international solidarity projects.',
      cta: 'Go on a mission →',
    },
    heroPage: {
      priceFrom: 'From €{price}',
    },
    missionTypes: {
      discover: 'Discover →',
      individuel: {
        title: 'Go on an individual mission',
        description: 'Travel on your own, as a pair or with others, and take part in hands-on biodiversity projects alongside local communities and partners on the ground.',
        badge: 'Individual volunteering',
        duration: '10 days to 4 weeks',
      },
      serviceCivique: {
        title: 'Do your Civic Service abroad',
        description: 'A committed experience for 16 to 25-year-olds to develop new skills while taking action for the environment and international solidarity.',
        badge: 'Civic Service',
        duration: '3 to 12 months',
      },
      groupeJeunes: {
        title: 'Join a youth volunteer project',
        description: 'Volunteer missions designed for schools, youth centres and organisations looking for a meaningful shared adventure.',
        badge: 'Youth group',
        duration: '10 days to 3 weeks',
      },
      congeSolidaire: {
        title: 'Take volunteer leave',
        description: 'Make your time off meaningful with a unique volunteering experience that supports biodiversity and local communities.',
        badge: 'Volunteer leave',
        duration: '10 days to 4 weeks',
      },
    },
    missions: {
      title: 'Our missions',
      subtitle: 'Because every journey is unique, we offer different ways to get involved, suited to your wishes and your availability.',
      cta: 'See all missions →',
    },
    testimonials: {
      title: 'Their stories',
      subtitle: 'Read about the experiences of the volunteers who have joined us on the ground.',
      cta: 'See all testimonials →',
      share: 'Been on a mission with us? Tell us about it →',
      modalTitle: 'Share your story',
    },
    actions: {
      title: 'Hands-on projects at the heart of local communities',
      subtitle: 'For more than 20 years, we have been running projects that support the Sustainable Development Goals (SDGs), an international framework of 17 goals set by the United Nations.',
      cta: 'See all field projects →',
    },
    media: {
      title: 'News & Media',
      subtitle: 'Follow life at Sens Solidaires through our events, our projects, our media appearances and our awareness-raising activities.',
      cta: 'See all news →',
    },
    partners: {
      title: 'They trust us',
      subtitle: 'Local authorities, institutions and organisations work alongside us to build a fairer, more caring world.',
      cta: 'Find out more about us →',
      logoAlt: '{name} logo',
    },
  },
}
