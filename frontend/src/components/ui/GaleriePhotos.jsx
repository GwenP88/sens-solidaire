// GaleriePhotos.jsx
// Galerie photos du site public : titre, sous-titre et carrousel — même présentation partout (détail mission, page Éducation).

// ── Composants UI
import Carousel from './Carousel'

// Props :
//   images       : [{ file_url, label }] — label = texte alternatif de la photo
//   title        : titre de la galerie (style h2 du site)
//   subtitle     : phrase d'introduction (facultative)
//   headingLevel : 'h2' (galerie = section de la page) ou 'h3' (galerie dans une section qui a déjà son h2)
function GaleriePhotos({ images, title, subtitle, headingLevel = 'h2' }) {
  if (!images?.length) return null
  const Heading = headingLevel

  return (
    <div className="flex flex-col">
      <Heading className="h2-style text-primary">{title}</Heading>
      {subtitle && <p className="text-body text-primary/90 mb-8">{subtitle}</p>}
      <Carousel
        items={images}
        showPagination={true}
        color="primary"
        renderSlide={(image) => (
          // Hauteur qui suit la largeur des photos : moins étirées sur grand écran (plus de 1440 px)
          <div className="w-full h-56 lg:h-64 min-[1440px]:h-80 min-[1800px]:h-96 overflow-hidden rounded-xl">
            <img loading="lazy" src={image.file_url} alt={image.label || ''} className="w-full h-full object-cover" />
          </div>
        )}
      />
    </div>
  )
}

export default GaleriePhotos
