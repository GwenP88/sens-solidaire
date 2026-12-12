// i18n/pages/odds.js
// Textes fixes — Objectifs de développement durable (section ODD, bandeau ODD, libellés des 17 ODD). Français et anglais côte à côte (mêmes clés), pour la relecture.

// Libellés français des 17 ODD : repris de utils/odds.js (aussi utilisés par le dashboard), pour n'avoir qu'une seule source
import { ODDS_LABELS } from '../../utils/odds'

export default {
  fr: {
    sectionTitle: 'Nos actions et les Objectifs de Développement Durable',
    learnMore: 'En savoir plus sur les ODD →',
    learnMore17: 'En savoir plus sur les 17 ODD →',
    listLabel: 'Les 17 Objectifs de Développement Durable',
    iconAlt: 'ODD {n}',
    iconTitle: 'ODD {n} : {label}',
    // Page officielle des ODD de l'ONU, dans la langue de la page
    infoUrl: 'https://www.un.org/sustainabledevelopment/fr/',
    labels: { ...ODDS_LABELS },
  },
  en: {
    sectionTitle: 'Our work and the Sustainable Development Goals',
    learnMore: 'Find out more about the SDGs →',
    learnMore17: 'Find out more about the 17 SDGs →',
    listLabel: 'The 17 Sustainable Development Goals',
    iconAlt: 'SDG {n}',
    iconTitle: 'SDG {n}: {label}',
    infoUrl: 'https://www.un.org/sustainabledevelopment/',
    // Libellés officiels anglais de l'ONU
    labels: {
      1: 'No poverty',
      2: 'Zero hunger',
      3: 'Good health and well-being',
      4: 'Quality education',
      5: 'Gender equality',
      6: 'Clean water and sanitation',
      7: 'Affordable and clean energy',
      8: 'Decent work and economic growth',
      9: 'Industry, innovation and infrastructure',
      10: 'Reduced inequalities',
      11: 'Sustainable cities and communities',
      12: 'Responsible consumption and production',
      13: 'Climate action',
      14: 'Life below water',
      15: 'Life on land',
      16: 'Peace, justice and strong institutions',
      17: 'Partnerships for the goals',
    },
  },
}
