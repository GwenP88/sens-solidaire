// i18n/useTranslation.js
// Hook des composants publics : const { t, lang, locale, localize } = useTranslation()
// t('nav.contact') : texte dans la langue active ; localize('/contact') : adresse dans la langue active (« /en/contact »).

import { useCallback, useContext } from 'react'
import LanguageContext from './LanguageContext'
import { translate, LOCALES } from './translate'
import { localizePath } from './paths'

export default function useTranslation() {
  const lang = useContext(LanguageContext)
  // useCallback : t et localize ne changent qu'avec la langue (utilisables dans les dépendances d'un useEffect)
  const t = useCallback((key, vars) => translate(lang, key, vars), [lang])
  const localize = useCallback(path => localizePath(path, lang), [lang])
  return { t, lang, locale: LOCALES[lang], localize }
}
