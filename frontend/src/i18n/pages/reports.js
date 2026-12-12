// i18n/pages/reports.js
// Textes fixes — Page Rapports d'activité (pages/RapportsActivite.jsx) et cartes de rapport. Français et anglais côte à côte (mêmes clés), pour la relecture.

export default {
  fr: {
    seoTitle: "Rapports d'activité",
    seoDescription: "Consultez les rapports d'activité annuels de Sens Solidaires : actions menées, bilan et transparence financière.",
    title: "Rapports d'activité",
    intro: "Retrouvez l'ensemble de nos rapports d'activité annuels, consultables librement.",
    cardType: "Rapport d'activité",
    // ── Carte de rapport (components/ui/RapportCard) : {name} = auteur du rapport, ou année à défaut
    cardAlt: 'Rapport {name}',
    download: 'Télécharger le rapport ↓',
  },
  en: {
    seoTitle: 'Annual reports',
    seoDescription: 'Read the annual reports of Sens Solidaires: our activities, achievements and financial transparency.',
    title: 'Annual reports',
    intro: 'Find all our annual reports here, freely available to read.',
    cardType: 'Annual report',
    cardAlt: 'Report {name}',
    download: 'Download the report ↓',
  },
}
