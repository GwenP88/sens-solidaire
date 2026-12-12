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

// ── Langue (tâche 135) : textes dans i18n/pages/education.js
import useTranslation from '../i18n/useTranslation'

function Education() {
  const { t } = useTranslation()
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('nav.education'), description: t('page.education.seoDescription'), image: '/images/design/hero/hero-education.webp' })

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
        title={t('page.education.heroTitle')}
        subtitle={t('page.education.heroSubtitle')}
      />

      {/* ── Navigation ancres ── */}
      {anchorSections.length > 0 && <AnchorNav variant="dark" sections={anchorSections} />}

      {/* ── Section ODD (fixe, composant partagé) ── */}
      <SectionODD subtitle={t('page.education.oddSubtitle')} />

      {/* ── Sections gérées depuis le dashboard ── */}
      {loading && <p className="text-body text-primary/90 italic padding-x padding-y">{t('page.education.loading')}</p>}
      {error && <p className="text-body text-primary/90 italic padding-x padding-y">{error}</p>}
      {sections.map((section, index) => (
        <EducationSection key={section.id} section={section} index={index} />
      ))}

      {/* ── CTA contact (fixe) ── */}
      <CTASection
        title={t('page.education.ctaTitle')}
        text={t('page.education.ctaText')}
        ctaLabel={t('page.education.contactUs')}
        ctaHref="/contact"
      />

      <ScrollToTop />
    </div>
  )
}

export default Education
