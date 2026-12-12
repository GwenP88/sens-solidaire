// i18n/LanguageFromUrl.jsx
// Lit la langue dans l'adresse (/en/… = anglais, sinon français) et la fournit à toute l'application.
// Met aussi à jour <html lang> : lecteurs d'écran et moteurs de recherche savent dans quelle langue est la page.

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import LanguageProvider from './LanguageProvider'
import { langFromPath } from './paths'

function LanguageFromUrl({ children }) {
  const { pathname } = useLocation()
  const lang = langFromPath(pathname)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return <LanguageProvider lang={lang}>{children}</LanguageProvider>
}

export default LanguageFromUrl
