// i18n/LocalizedLink.jsx
// Lien interne du site public : même usage que <Link> de React Router, avec « /en » ajouté devant l'adresse quand la page est en anglais.

import { Link } from 'react-router-dom'
import useTranslation from './useTranslation'

function LocalizedLink({ to, ...props }) {
  const { localize } = useTranslation()
  // to peut être une chaîne (« /contact ») ou un objet ({ pathname, search })
  const target = typeof to === 'string' ? localize(to) : { ...to, pathname: localize(to?.pathname) }
  return <Link to={target} {...props} />
}

export default LocalizedLink
