// CookieBanner.jsx
// Bannière cookies CNIL — s'affiche au premier chargement si pas de consentement stocké
// Le choix est persisté dans localStorage sous la clé 'cookie_consent'

// ── React
import { useState, useEffect } from 'react'
// Lien interne : « /en » ajouté sur les pages anglaises (tâche 135)
import Link from '../../i18n/LocalizedLink'

// ── Composants UI
import Button from './Button'

// ── Traduction des textes fixes (tâche 135)
import useTranslation from '../../i18n/useTranslation'

function CookieBanner() {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent')
    if (!consent) setVisible(true)
  }, [])

  const handleAccept = () => {
    localStorage.setItem('cookie_consent', 'accepted')
    setVisible(false)
  }

  const handleRefuse = () => {
    localStorage.setItem('cookie_consent', 'refused')
    setVisible(false)
  }

  if (!visible) return null

  return (
    // role="region" + aria-label : la bannière est annoncée et retrouvable par les lecteurs d'écran
    <div role="region" aria-label={t('cookies.region')} className="fixed bottom-0 left-0 right-0 z-50 bg-primary padding-x py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-sm md:gap-lg shadow-lg">

      {/* Message d'information + lien politique cookies */}
      <p className="text-body text-surface/80 max-w-2xl">
        {t('cookies.message')}{' '}
        <Link to="/cookies" className="link-inline text-surface hover:text-accent">
          {t('cookies.learnMore')}
        </Link>
      </p>

      {/* Boutons refuser / accepter */}
      <div className="flex gap-sm shrink-0 w-full md:w-auto">
        <Button label={t('cookies.refuse')} variant="secondary" onClick={handleRefuse} />
        <Button label={t('cookies.accept')} variant="primary" onClick={handleAccept} />
      </div>

    </div>
  )
}

export default CookieBanner