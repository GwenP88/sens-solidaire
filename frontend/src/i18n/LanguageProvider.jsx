// i18n/LanguageProvider.jsx
// Fournit la langue aux composants. Branché par LanguageFromUrl (langue lue dans l'adresse) ; utilisé seul dans les tests.

import LanguageContext from './LanguageContext'
import { DEFAULT_LANG, LANGUAGES } from './translate'
import { setApiLanguage } from '../services/api/client'

function LanguageProvider({ lang = DEFAULT_LANG, children }) {
  // Langue inconnue → français (jamais de page sans texte)
  const safeLang = LANGUAGES.includes(lang) ? lang : DEFAULT_LANG
  // Langue des contenus demandés au serveur (tâche 135). Réglée pendant le rendu, avant les effets
  // des pages qui chargent leurs données ; sans autre effet de bord (simple variable).
  setApiLanguage(safeLang)
  return <LanguageContext.Provider value={safeLang}>{children}</LanguageContext.Provider>
}

export default LanguageProvider
