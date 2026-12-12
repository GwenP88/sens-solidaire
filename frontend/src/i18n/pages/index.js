// i18n/pages/index.js
// Registre des textes par page (tâche 135) : chaque fichier contient le français et l'anglais côte à côte.
// Utilisation : t('page.home.heroTitle') ; ajouter ici tout nouveau fichier de textes.

import home from './home'
import missions from './missions'
import missionDetail from './missionDetail'
import location from './location'
import testimonials from './testimonials'
import filters from './filters'
import about from './about'
import team from './team'
import support from './support'
import reports from './reports'
import contact from './contact'
import impact from './impact'
import education from './education'
import mediaPage from './mediaPage'
import country from './country'
import odds from './odds'
import legalNotice from './legalNotice'
import privacy from './privacy'
import cookiesPolicy from './cookiesPolicy'

export const PAGE_TEXTS = {
  home,
  missions,
  missionDetail,
  location,
  testimonials,
  filters,
  about,
  team,
  support,
  reports,
  contact,
  impact,
  education,
  mediaPage,
  country,
  odds,
  legalNotice,
  privacy,
  cookiesPolicy,
}

// Dictionnaire d'une langue : { home: {…}, missions: {…} }
export const pagesFor = (lang) =>
  Object.fromEntries(Object.entries(PAGE_TEXTS).map(([name, texts]) => [name, texts[lang] ?? {}]))
