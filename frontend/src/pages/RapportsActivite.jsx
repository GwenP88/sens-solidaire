// RapportsActivite.jsx
// Page rapports d'activité — PDFs téléchargeables par année

// ── React
import { useState, useEffect } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── API
import { fetchActivityReports } from '../services/api'

// ── Composants UI
import ScrollToTop from '../components/ui/ScrollToTop'

// ── Composants métier
import RapportCard from '../components/ui/RapportCard'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/reports.js
import useTranslation from '../i18n/useTranslation'

function RapportsActivite() {
  const { t, lang } = useTranslation()
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('page.reports.seoTitle'), description: t('page.reports.seoDescription') })

  const [rapports, setRapports] = useState([])

  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    fetchActivityReports().then(setRapports).catch(console.error)
  }, [refreshKey])

  return (
    <div className="bg-surface min-h-screen">

      <div className="bg-primary h-20" />

      <section className="padding-y padding-x max-w-6xl mx-auto flex flex-col gap-lg">

        <div className="flex flex-col gap-xs">
          <h1 className="h1-style text-primary">{t('page.reports.title')}</h1>
          <p className="text-body text-primary/60">{t('page.reports.intro')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md">
          {rapports.map(r => (
            <RapportCard
              key={r.annee}
              annee={r.annee}
              type={t('page.reports.cardType')}
              pdf_url={r.url}
              noteKey={lang === 'en' && !r.url_en ? 'common.inFrench' : null}  // sans PDF anglais : « PDF in French »
              image="/images/placeholders/placeholder-rapport-activite.webp"
              bg="bg-primary"
            />
          ))}
        </div>

      </section>

      <ScrollToTop />
    </div>
  )
}

export default RapportsActivite