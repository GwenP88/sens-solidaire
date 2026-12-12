// englishVersionColumn.jsx
// Colonne « Version anglaise » prête à ajouter à la configuration d'un DashboardTable (tâche 135), masquée sur téléphone.

import TranslationBadge from './TranslationBadge'

export const ENGLISH_VERSION_COLUMN = {
  key: 'translated',
  label: 'Version anglaise',
  hideOnMobile: true,
  render: (row) => <TranslationBadge translated={row.translated} />,
}
