// utils/fileAccept.js
// Vérifie qu'un fichier correspond à l'attribut « accept » d'un champ (utile pour les fichiers glissés-déposés, que le navigateur ne filtre pas).

// accept : liste séparée par des virgules — types (« application/pdf »), familles (« image/* ») ou extensions (« .pdf »)
export const matchesAccept = (file, accept) => {
  if (!accept) return true
  const name = file.name.toLowerCase()
  const type = (file.type || '').toLowerCase()
  return accept.split(',').map(a => a.trim().toLowerCase()).filter(Boolean).some(rule => {
    if (rule.startsWith('.')) return name.endsWith(rule)
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1))
    return type === rule
  })
}
