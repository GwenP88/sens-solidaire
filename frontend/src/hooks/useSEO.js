// useSEO.js
// Titre d'onglet, description Google et aperçu réseaux sociaux (Open Graph) propres à chaque page (tâche 174).
// Hook plutôt que composant : une ligne en haut de la page, appelée avant les « return » de chargement,
// et mise à jour automatique quand les données d'une page détail arrivent.

// ── React
import { useEffect } from 'react'

// ── Utils
import { previewShortDescription } from '../utils/shortDescription'

// ── Langue (tâche 135) : chaque page existe en français (/missions) et en anglais (/en/missions)
import useTranslation from '../i18n/useTranslation'
import { localizePath, stripLangPrefix } from '../i18n/paths'

// ── Valeurs par défaut — reprises de index.html (ce que voient les robots qui n'exécutent pas JavaScript)
const SITE_NAME = 'Sens Solidaires'
// Titre et description par défaut : i18n (seo.defaultTitle, seo.defaultDescription), même texte français que index.html
// JPEG 1200 × 630 : format recommandé pour les aperçus, lu par tous les réseaux sociaux (pas tous le WebP)
const DEFAULT_IMAGE = '/images/design/og-default.jpg'

// ── Domaine public de référence (D11) : adresses de référence, paires FR / EN et aperçus pointent toujours
// sur www, quelle que soit l'adresse affichée (préproduction, ngrok, sensolidaire.org sans www).
// Même valeur que le plan du site côté serveur (backend/src/utils/sitemap.js, PUBLIC_SITE_URL).
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://www.sensolidaire.org').replace(/\/+$/, '')

// ── Crée la balise <meta> si elle n'existe pas encore, puis met à jour son contenu
// attr : 'name' (description, robots, twitter:…) ou 'property' (og:…)
const setMeta = (attr, key, content) => {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

// ── Adresse de référence de la page (évite que Google voie /missions et /missions?type=x comme deux pages)
const setCanonical = (href) => {
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

// ── Versions linguistiques de la page (hreflang) : Google relie /missions et /en/missions et montre
// à chaque visiteur la bonne langue. x-default = version proposée aux autres langues (français).
// links : { fr: url, en: url, 'x-default': url } ; null = retirer les balises (pages non référencées)
const setAlternates = (links) => {
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(link => link.remove())
  if (!links) return
  Object.entries(links).forEach(([hreflang, href]) => {
    const link = document.createElement('link')
    link.setAttribute('rel', 'alternate')
    link.setAttribute('hreflang', hreflang)
    link.setAttribute('href', href)
    document.head.appendChild(link)
  })
}

// Langue annoncée aux réseaux sociaux (Open Graph)
const OG_LOCALES = { fr: 'fr_FR', en: 'en_GB' }

// Les réseaux sociaux exigent une adresse d'image complète (https://…), pas un chemin relatif
const toAbsoluteUrl = (url) => (url?.startsWith('/') ? `${SITE_URL}${url}` : url)

// Paramètres :
//   title       : titre de la page (« | Sens Solidaires » est ajouté automatiquement) — absent = accueil
//   description : texte affiché par Google sous le titre — nettoyé et coupé à ~160 caractères
//   image       : photo de l'aperçu partagé sur les réseaux sociaux
//   noindex     : true pour les pages à ne pas référencer (dashboard, connexion)
//   translated  : false pour une fiche dont le contenu principal n'est pas encore traduit en anglais (tâche 135,
//                 choix du 12 décembre) : sa page anglaise reste consultable mais n'est pas référencée, et aucune
//                 paire FR / EN n'est déclarée, ni sur la page anglaise ni sur la française
export default function useSEO({ title, description, image, noindex = false, translated = true } = {}) {
  const { t, lang } = useTranslation()

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — ${t('seo.defaultTitle')}`
    // Le repère « --- » de la description courte et les retours à la ligne n'ont pas leur place dans Google
    const cleanDescription = previewShortDescription((description || t('seo.defaultDescription')).replace(/\s+/g, ' '), 160)
    const url = `${SITE_URL}${window.location.pathname}`

    document.title = fullTitle
    setMeta('name', 'description', cleanDescription)
    // Page anglaise d'une fiche non traduite : retirée de Google, mais ses liens restent suivis
    const untranslatedEnglish = !translated && lang === 'en'
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : untranslatedEnglish ? 'noindex, follow' : 'index, follow')
    setCanonical(url)

    // Paires FR / EN : même page sans préfixe et sous /en
    const frPath = stripLangPrefix(window.location.pathname)
    const frUrl = `${SITE_URL}${frPath}`
    setAlternates(noindex || !translated ? null : {
      fr: frUrl,
      en: `${SITE_URL}${localizePath(frPath, 'en')}`,
      'x-default': frUrl,
    })

    // Open Graph : aperçu (titre, texte, photo) quand le lien est partagé sur Facebook, LinkedIn, WhatsApp…
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', cleanDescription)
    setMeta('property', 'og:image', toAbsoluteUrl(image || DEFAULT_IMAGE))
    setMeta('property', 'og:url', url)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('property', 'og:locale', OG_LOCALES[lang])
  }, [title, description, image, noindex, translated, lang, t])
}
