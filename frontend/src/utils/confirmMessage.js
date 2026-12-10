// utils/confirmMessage.js
// Texte commun des modales de confirmation du dashboard : action + type, puis nom, puis conséquence(s).

// Ex. : buildConfirmMessage({ action: 'Mettre en pause', what: 'la mission', name: 'Kenya', consequences: ['Elle deviendra…'] })
//   → 'Mettre en pause la mission\n"Kenya" ?\n\nElle deviendra…'
// L'espace insécable (\u00a0) empêche le « ? » de partir seul à la ligne.
export function buildConfirmMessage({ action, what, name, consequences = [] }) {
  const question = `${action} ${what}\n"${name}"\u00a0?`
  return [question, ...consequences.filter(Boolean)].join('\n\n')
}
