// sitemapService.js
// Logique métier — pages à inscrire dans le plan du site : pages fixes + contenus publiés lus en base.

import prisma from '../config/db.js'
import { STATIC_PATHS } from '../utils/sitemap.js'
import { isTranslated } from '../utils/translation.js'

// Seules les adresses qui affichent vraiment une page sur le site public :
//   - missions de volontariat individuel publiées (les autres types n'ont pas de page détail) ;
//   - lieux et actions terrain publiés ;
//   - articles publiés qui ont leur contenu sur le site (un article qui renvoie vers un autre site n'est pas référencé).
// Brouillons / contenus en pause (is_active = false), dashboard et pages introuvables : jamais inscrits.
export const getSitemapPages = async () => {
  const published = { is_active: true }
  const fields = { slug: true, updated_at: true }
  // Champs principaux en français et en anglais : de quoi appliquer la règle « fiche traduite »
  const both = (...names) => Object.fromEntries(names.flatMap(n => [[n, true], [`${n}_en`, true]]))

  const [missions, locations, actions, posts] = await Promise.all([
    prisma.mission.findMany({ where: { ...published, type: 'volontariat_individuel' }, select: { ...fields, ...both('title', 'short_description', 'description') }, orderBy: { slug: 'asc' } }),
    prisma.location.findMany({ where: published, select: { ...fields, ...both('description') }, orderBy: { slug: 'asc' } }),
    prisma.fieldAction.findMany({ where: published, select: { ...fields, ...both('title', 'description', 'content') }, orderBy: { slug: 'asc' } }),
    prisma.mediaPost.findMany({ where: { ...published, external_url: null }, select: { ...fields, ...both('title', 'content') }, orderBy: { slug: 'asc' } }),
  ])

  // Fiche non traduite : seulement son adresse française (règle commune, utils/translation.js ;
  // docs/conception-traduction-contenus.md, § 3)
  const toPages = (rows, base) => rows.map(r => ({ path: `${base}/${r.slug}`, lastmod: r.updated_at, translated: isTranslated(r) }))

  return [
    // Pages fixes : textes traduits dans le frontend (i18n), toujours en deux langues
    ...STATIC_PATHS.map(path => ({ path, lastmod: null, translated: true })),
    ...toPages(missions, '/missions'),
    ...toPages(locations, '/lieux'),
    ...toPages(actions, '/notre-impact'),
    ...toPages(posts, '/medias-et-actualites'),
  ]
}
