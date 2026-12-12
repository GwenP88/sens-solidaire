// sitemapController.js
// GET /sitemap.xml — plan du site au format XML, recalculé à chaque demande (suit les publications du dashboard).

import { getSitemapPages } from '../services/sitemapService.js'
import { buildSitemapXml } from '../utils/sitemap.js'

export const getSitemapController = async (req, res, next) => {
  try {
    const xml = buildSitemapXml(await getSitemapPages())
    // Une heure en cache : les robots passent rarement, et une publication apparaît au plus tard une heure après
    res.set('Cache-Control', 'public, max-age=3600')
    res.type('application/xml').send(xml)
  } catch (err) {
    next(err)
  }
}
