// BaseContentCard.jsx
// Composant de base — carte image + contenu (empilés sur mobile et desktop, côte à côte sur tablette)
// Utilisé par : ImpactCard, EducationCard

// Hauteur libre, donnée par le contenu : jamais de texte coupé ni de blanc imposé.
// h-full : dans une grille ou un carrousel, toutes les cartes d'une rangée prennent la hauteur de la plus haute
// (la zone contenu s'allonge, la zone basse — bouton — reste collée en bas grâce au justify-between).
// Photo : format paysage 3:2 en portrait (mobile et dès 1024px) ; sur tablette (768-1023px) elle est à gauche,
// sur toute la hauteur de la carte (image en absolute : sa taille d'origine n'agrandit pas la carte).
function BaseContentCard({
  image,
  fallbackImage = '/images/placeholders/placeholder-action-1.webp',
  alt = '',
  bg = 'bg-surface',
  imageWidth = 'md:w-64',
  padding = 'p-6',
  className = '',
  imageOverlay,
  children,
}) {
  return (
    <article className={`flex flex-col md:flex-row lg:flex-col h-full ${bg} rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow ${className}`}>

      {/* ── Zone image ── */}
      <div className={`relative w-full aspect-[3/2] md:aspect-auto md:min-h-56 ${imageWidth} lg:aspect-[3/2] lg:w-full shrink-0 overflow-hidden`}>
        <img loading="lazy" src={image || fallbackImage} alt={alt} className="absolute inset-0 w-full h-full object-cover" />
        {imageOverlay && imageOverlay}
      </div>

      {/* ── Zone contenu ── */}
      <div className={`flex flex-col justify-between gap-md flex-1 min-w-0 ${padding}`}>
        {children}
      </div>

    </article>
  )
}

export default BaseContentCard
