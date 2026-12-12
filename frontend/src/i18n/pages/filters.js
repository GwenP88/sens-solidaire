// i18n/pages/filters.js
// Textes fixes — Libellés des filtres du site public (types de mission, pays, thèmes, années). Français et anglais côte à côte (mêmes clés), pour la relecture.
// Utilisés par translateFilters() / translateFilterConfig() (utils/filters.js) ; le dashboard garde les libellés français de utils/filters.js.

export default {
  fr: {
    missionType: {
      all: 'Toutes',
      individual: 'Volontariat individuel',
      civicService: 'Service civique',
      youthGroup: 'Groupe jeunes',
      volunteerLeave: 'Congé de solidarité',
    },
    actionTags: {
      all: 'Tous les thèmes',
      biodiversity: 'Biodiversité',
      solidarity: 'Solidarité',
      food: 'Alimentation',
      health: 'Santé',
      education: 'Éducation',
      equality: 'Égalité',
      development: 'Développement',
      cooperation: 'Coopération',
      environment: 'Environnement',
    },
    mediaTheme: {
      all: 'Tous les thèmes',
      newsletter: 'Newsletter',
      pressReview: 'Revue de presse',
      interviewRadio: 'Interview & radio',
      associationLife: "Vie de l'association",
      educationAwareness: 'Éducation & sensibilisation',
      event: 'Événement',
      inTheNews: 'Ils parlent de nous',
    },
    view: {
      testimonials: 'Témoignages',
      missionReports: 'Rapports de mission',
    },
    placeholders: {
      allCountries: 'Tous les pays',
      allTypes: 'Tous les types',
      allMissions: 'Toutes les missions',
      allDestinations: 'Toutes les destinations',
      allYears: 'Toutes les années',
      allThemes: 'Tous les thèmes',
    },
  },
  en: {
    missionType: {
      all: 'All',
      individual: 'Individual volunteering',
      civicService: 'Civic Service',
      youthGroup: 'Youth group',
      volunteerLeave: 'Volunteer leave',
    },
    actionTags: {
      all: 'All themes',
      biodiversity: 'Biodiversity',
      solidarity: 'Solidarity',
      food: 'Food',
      health: 'Health',
      education: 'Education',
      equality: 'Equality',
      development: 'Development',
      cooperation: 'Cooperation',
      environment: 'Environment',
    },
    mediaTheme: {
      all: 'All themes',
      newsletter: 'Newsletter',
      pressReview: 'Press review',
      interviewRadio: 'Interviews & radio',
      associationLife: 'Life of the organisation',
      educationAwareness: 'Education & awareness',
      event: 'Events',
      inTheNews: 'In the news',
    },
    view: {
      testimonials: 'Testimonials',
      missionReports: 'Mission reports',
    },
    placeholders: {
      allCountries: 'All countries',
      allTypes: 'All types',
      allMissions: 'All missions',
      allDestinations: 'All destinations',
      allYears: 'All years',
      allThemes: 'All themes',
    },
  },
}
