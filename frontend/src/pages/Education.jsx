// Education.jsx
// Page Éducation & Sensibilisation — hero, ODD et appel à contacter fixes ; sections gérées depuis le dashboard (tâche 172).

// ── React
import { useState, useEffect } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── API
import { fetchEducationSections } from '../services/api'

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'
import CTASection from '../components/ui/CTASection'

// ── Composants UI
import ScrollToTop from '../components/ui/ScrollToTop'
import AnchorNav from '../components/navigation/AnchorNav'
import SectionODD from '../components/ui/SectionODD'

// ── Composants métier (section complète, partagée avec les pages /france et /suisse)
import EducationSection from '../components/education/EducationSection'

// ── Référencement
import useSEO from '../hooks/useSEO'

function Education() {
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: 'Éducation & sensibilisation', description: "Ateliers pédagogiques, correspondance scolaire et relais Éco-École : les actions éducatives de Sens Solidaires pour les écoles et les jeunes.", image: '/images/design/hero/hero-education.webp' })

  const [sections, setSections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    fetchEducationSections()
      .then(setSections)
      .catch(err => {
        console.error(err)
        setError(err.message)
      })
      .finally(() => setLoading(false))
  }, [refreshKey])

  // Menu d'ancres généré à partir des sections visibles, dans l'ordre choisi dans le dashboard
  const anchorSections = sections.map(s => ({ label: s.title, id: s.slug }))

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero immersif ── */}
      <HeroPage
        image="/images/design/hero/hero-education.webp"
        title="Éducation & Sensibilisation"
        subtitle="Nous intervenons dans les écoles, collèges et lycées pour sensibiliser les jeunes à la biodiversité et au développement durable."
      />

      {/* ── Navigation ancres ── */}
      {anchorSections.length > 0 && <AnchorNav variant="dark" sections={anchorSections} />}

      {/* ── Section ODD (fixe, composant partagé) ── */}
      <SectionODD subtitle="Les Objectifs de Développement Durable (ODD) sont 17 grands objectifs définis par l'ONU pour relever les défis sociaux, environnementaux et économiques de notre époque. Toutes nos actions d'éducation et de sensibilisation s'inscrivent dans cette dynamique." />

      {/* ── Sections gérées depuis le dashboard ── */}
      {loading && <p className="text-body text-primary/90 italic padding-x padding-y">Chargement...</p>}
      {error && <p className="text-body text-primary/90 italic padding-x padding-y">{error}</p>}
      {sections.map((section, index) => (
        <EducationSection key={section.id} section={section} index={index} />
      ))}

      {/* ── CTA contact (fixe) ── */}
      <CTASection
        title="Vous souhaitez accueillir une intervention ?"
        text="Notre équipe se déplace dans vos locaux ou vous accueille dans nos bureaux."
        ctaLabel="Nous contacter →"
        ctaHref="/contact"
      />

      <ScrollToTop />
    </div>
  )
}

export default Education
