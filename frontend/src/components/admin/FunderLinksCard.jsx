// FunderLinksCard.jsx
// Encart « Liens par pays » (tâche 172E) : adresses des pages /france et /suisse à copier, contenus visibles sur chacune,
// alerte pour les contenus sans pays coché (absents des deux pages).

import { useState, useEffect } from 'react'
import { fetchEducationSections, fetchFieldActions, fetchMediaPosts } from '../../services/api'

// Pages pays : même chemin que les routes de App.jsx
const PAGES = [
  { pays: 'FRANCE', nom: 'France', path: '/france' },
  { pays: 'SUISSE', nom: 'Suisse', path: '/suisse' },
]

// Les trois contenus concernés par le pays (même ordre partout)
const loadLists = (rattachement) => Promise.all([
  fetchEducationSections(rattachement),
  fetchFieldActions(null, rattachement),
  fetchMediaPosts(rattachement),
])

// « 1 article », « 3 articles »
const plural = (n, singulier, pluriel) => `${n} ${n > 1 ? pluriel : singulier}`

// « 3 sections Éducation et 8 articles » : types absents omis, « et » avant le dernier
const describe = ([sections, actions, posts]) => {
  const parts = [
    sections.length && plural(sections.length, 'section Éducation', 'sections Éducation'),
    actions.length && plural(actions.length, 'action terrain', 'actions terrain'),
    posts.length && plural(posts.length, 'article', 'articles'),
  ].filter(Boolean)
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} et ${parts.at(-1)}` : parts[0]
}

const total = (lists) => lists.reduce((sum, list) => sum + list.length, 0)

// ── Une ligne par pays : adresse, copie, ouverture, contenus visibles ──
function FunderLinkRow({ nom, url, lists }) {
  const [copyState, setCopyState] = useState(null) // null | 'ok' | 'error'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopyState('ok')
    } catch {
      // Copie refusée par le navigateur : la cliente peut sélectionner l'adresse elle-même
      setCopyState('error')
    }
    setTimeout(() => setCopyState(null), 3000)
  }

  const count = lists ? total(lists) : null
  const inputId = `lien-financeurs-${nom.toLowerCase()}`

  return (
    <div className="flex flex-col gap-2 p-3 bg-white border border-gray-200 rounded-lg">
      <label htmlFor={inputId} className="text-sm font-medium text-dash-text">Page {nom}</label>

      <div className="flex flex-col @xl:flex-row gap-2">
        {/* @xl (bloc d'au moins 576px de large, pas l'écran) : adresse et boutons sur une ligne ; sinon l'un sous l'autre.
            Adresse en lecture seule : sélectionnable si la copie automatique échoue */}
        <input
          id={inputId}
          type="text"
          readOnly
          value={url}
          onFocus={e => e.target.select()}
          className="flex-1 min-w-0 border border-gray-300 rounded-lg px-3 py-2 text-sm text-dash-text bg-gray-50"
        />
        {/* Boutons l'un sous l'autre si le bloc fait moins de 256px de large (téléphone de 320px) */}
        <div className="flex flex-col @min-[16rem]:flex-row gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 @xl:flex-none px-4 py-2 text-sm font-medium bg-dash-action text-white rounded-lg hover:bg-dash-action/90 transition-colors"
          >
            {copyState === 'ok' ? 'Lien copié' : 'Copier le lien'}
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 @xl:flex-none px-4 py-2 text-sm text-center text-dash-action border border-dash-action rounded-lg hover:bg-dash-action/10 transition-colors"
          >
            Voir la page
          </a>
        </div>
      </div>

      {/* Annonce aux lecteurs d'écran du résultat de la copie */}
      <p className="text-xs text-dash-danger" role="status">
        {copyState === 'error' && "La copie automatique n'a pas fonctionné : cliquez dans l'adresse, puis copiez-la (Ctrl + C)."}
      </p>

      {lists && (
        <p className={`text-xs ${count === 0 ? 'text-dash-warning font-medium' : 'text-dash-legend'}`}>
          {count === 0
            ? "Cette page est vide : cochez ce pays sur au moins un contenu avant d'envoyer le lien."
            : `${plural(count, 'contenu', 'contenus')} sur cette page — ${describe(lists)}.`}
        </p>
      )}
    </div>
  )
}

function FunderLinksCard() {
  const [byPays, setByPays] = useState(null)        // { FRANCE: [sections, actions, posts], SUISSE: [...] }
  const [unassigned, setUnassigned] = useState(null) // contenus visibles sans pays coché
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([loadLists('FRANCE'), loadLists('SUISSE'), loadLists(null)])
      .then(([france, suisse, all]) => {
        setByPays({ FRANCE: france, SUISSE: suisse })
        setUnassigned(all.map(list => list.filter(item => !item.rattachement)))
      })
      .catch(() => setError("Impossible de compter les contenus de chaque page. Les liens restent utilisables."))
  }, [])

  // Adresse du site ouvert : localhost en développement, le vrai domaine en production
  const origin = window.location.origin
  const unassignedCount = unassigned ? total(unassigned) : 0

  return (
    <section className="@container flex flex-col gap-3 p-5 bg-gray-50 border border-gray-200 rounded-xl" aria-labelledby="liens-financeurs-titre">
      <div className="flex flex-col gap-1">
        <h2 id="liens-financeurs-titre" className="font-heading font-bold text-lg text-dash-title">Liens par pays</h2>
        <p className="text-sm text-dash-legend">
          Chaque page regroupe les contenus publiés associés à son pays. Les contenus associés à la France et à la Suisse apparaissent sur les deux pages.
        </p>
      </div>

      {PAGES.map(page => (
        <FunderLinkRow key={page.pays} nom={page.nom} url={`${origin}${page.path}`} lists={byPays?.[page.pays]} />
      ))}

      {error && <p className="text-sm text-dash-danger">{error}</p>}

      {unassignedCount > 0 && (
        <p className="text-sm text-dash-warning bg-dash-warning/10 rounded-lg px-4 py-3">
          {unassignedCount > 1
            ? `${unassignedCount} contenus publiés sont sans pays associé. Ils n'apparaissent ni sur la page France ni sur la page Suisse. Pour les afficher, cochez le ou les pays concernés dans chaque fiche.`
            : "1 contenu publié est sans pays associé. Il n'apparaît ni sur la page France ni sur la page Suisse. Pour l'afficher, cochez le ou les pays concernés dans sa fiche."}
        </p>
      )}
    </section>
  )
}

export default FunderLinksCard
