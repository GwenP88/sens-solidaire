// RouteScrollReset.jsx
// Remet le scroll en haut de page à chaque changement de route.
// Sans ce composant, React Router garde la position de scroll précédente —
// une page longue suivie d'une page courte peut afficher son bas au lieu du haut.
// Exception : navigation marquée { state: { keepScroll: true } } (ouverture / fermeture d'un article en modale,
// qui change l'adresse sans changer de page) : la position est gardée.

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

function RouteScrollReset() {
  const { pathname, state } = useLocation()
  const keepScroll = state?.keepScroll === true

  useEffect(() => {
    if (!keepScroll) window.scrollTo(0, 0)
  }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps -- keepScroll lu au changement d'adresse seulement

  return null
}

export default RouteScrollReset