// TranslationBadge.jsx
// Colonne « Version anglaise » des listes du dashboard (tâche 135) : « Complète » en vert ou « À traduire » en orange, d'après `translated`.

function TranslationBadge({ translated }) {
  return translated
    ? <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-dash-success/10 text-dash-success">Complète</span>
    : <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-dash-warning/10 text-dash-warning">À traduire</span>
}

export default TranslationBadge
