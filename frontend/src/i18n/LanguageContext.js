// i18n/LanguageContext.js
// Contexte React de la langue du site public : français par défaut, même sans fournisseur (composants et tests inchangés).

import { createContext } from 'react'
import { DEFAULT_LANG } from './translate'

const LanguageContext = createContext(DEFAULT_LANG)

export default LanguageContext
