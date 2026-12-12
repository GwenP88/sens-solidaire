// Contact.jsx
// Page contact — formulaire + coordonnées référente + photo

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'

// ── Composants UI
import ScrollToTop from '../components/ui/ScrollToTop'
import Section from '../components/ui/Section'

// ── Composants formulaire
import ContactForm from '../components/forms/ContactForm'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/contact.js
import useTranslation from '../i18n/useTranslation'

function Contact() {
  const { t } = useTranslation()
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('nav.contact'), description: t('page.contact.seoDescription'), image: '/images/design/hero/contact-hero.webp' })

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero immersif ── */}
      <HeroPage
        image="/images/design/hero/contact-hero.webp"
        title={t('page.contact.heroTitle')}
        subtitle={t('page.contact.heroSubtitle')}
      />

      <Section title={t('page.contact.sectionTitle')}>

        {/* ── Intro + carte référente ── */}
        <div className="flex flex-col md:flex-row gap-lg items-start">

          {/* Texte d'introduction — 2/3 */}
          <p className="text-body text-primary/90 flex-1">
            {t('page.contact.intro')}<br /><br />
            <span className="text-mention text-primary/90">{t('page.contact.commitment')}</span>
          </p>

          {/* Carte référente — 1/3 */}
          {/* h3-style mb-0 : dans flex flex-col gap-xs, marge redondante avec gap */}
          <div className="w-full md:w-1/3 shrink-0 flex flex-col items-center gap-xs p-6 bg-surface-mid rounded-2xl text-center">
            <h3 className="h3-style text-primary mb-0">Delphine Thibaut</h3>
            <p className="text-caption text-primary/90">{t('page.contact.referentRole')}</p>
            <a href="mailto:contact@sensolidaire.org" className="link-inline text-primary/90 hover:text-accent">
              contact@sensolidaire.org
            </a>
            <a href="tel:+33637766013" className="link-nav text-primary/90">
              +33 6 73 76 60 13
            </a>
          </div>

        </div>

        {/* ── Layout 2 colonnes — photo + formulaire ── */}
        <div className="flex flex-col-reverse xl:flex-row gap-lg items-stretch mt-8">

          {/* Photo — cachée mobile, visible 768+, 1/3 desktop */}
          <div className="hidden md:block xl:w-1/3 xl:shrink-0">
            <img
              loading="lazy"
              src="/images/design/contact.webp"
              alt={t('page.contact.photoAlt')}
              className="w-full h-64 xl:h-full object-cover rounded-2xl"
            />
          </div>

          {/* Formulaire */}
          <div className="flex-1 bg-white rounded-2xl shadow-sm p-8">
            <ContactForm />
          </div>

        </div>

      </Section>

      <ScrollToTop />
    </div>
  )
}

export default Contact