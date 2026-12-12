// APropos.jsx
// Page à propos — histoire, valeurs, champs d'activité, engagements, équipe, transparence

// ── React
import { useState, useEffect } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── API
import { fetchTeamMembers } from '../services/api'

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'

// ── Composants UI
import Button from '../components/ui/Button'
import ScrollToTop from '../components/ui/ScrollToTop'
import Section from '../components/ui/Section'
import TeamMemberCard from '../components/team/TeamMemberCard'
import Carousel from '../components/ui/Carousel'
import AnchorNav from '../components/navigation/AnchorNav'

// ── Utils
import { IconHeart, IconGlobe, IconPeople, IconLeaf, IconGuide } from '../utils/icons'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/about.js
import useTranslation from '../i18n/useTranslation'

// ── Données statiques — valeurs de l'association (contenu fixe)
// Titres et descriptions dans i18n/pages/about.js (values.<key>)
const VALEURS = [
  { icon: IconHeart, key: 'solidarity' },
  { icon: IconLeaf, key: 'respect' },
  { icon: IconPeople, key: 'exchange' },
  { icon: IconGuide, key: 'education' },
  { icon: IconGlobe, key: 'responsibility' },
]

// ── Données statiques — champs d'activité (contenu fixe), textes dans i18n/pages/about.js (activities.<key>)
const ACTIVITES = ['environment', 'education', 'solidarity', 'information']

// ── Ancres de la page : libellés dans i18n/pages/about.js (anchors.<key>), identifiants inchangés
const ANCHOR_SECTIONS = [
  { key: 'history', id: 'histoire' },
  { key: 'values', id: 'valeurs' },
  { key: 'activities', id: 'champs-activite' },
  { key: 'team', id: 'equipe' },
  { key: 'report', id: 'rapport-activite' },
]

function APropos() {
  const { t } = useTranslation()
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('page.about.seoTitle'), description: t('page.about.seoDescription') })

// ── État local — membres direction + bureau pour l'aperçu équipe
const [direction, setDirection] = useState([])
const [bureau, setBureau] = useState([])

const refreshKey = useRefreshOnFocus()
useEffect(() => {
  fetchTeamMembers('direction', 4)
    .then(setDirection)
    .catch(console.error)
  fetchTeamMembers('bureau', 4)
    .then(setBureau)
    .catch(console.error)
}, [refreshKey])

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero immersif ── */}
      <HeroPage
        image="/images/design/hero/hero-home.webp"
        title={t('page.about.heroTitle')}
        subtitle={t('page.about.heroSubtitle')}
      />

      <AnchorNav sections={ANCHOR_SECTIONS.map(({ key, id }) => ({ id, label: t(`page.about.anchors.${key}`) }))} />

      {/* ── Notre histoire — texte + image ── */}
      <Section eyebrow={t('page.about.history.eyebrow')} id="histoire" title={<>{t('page.about.history.title')} <span className="text-accent-2">{t('page.about.history.titleHighlight')}</span></>}>
        <div className="flex flex-col xl:flex-row gap-lg items-center">
          <div className="flex flex-col gap-sm flex-1">
            <p className="text-body text-primary/80">
              {t('page.about.history.paragraph1')}
            </p>
            <p className="text-body text-primary/80">
              {t('page.about.history.paragraph2')}
            </p>
            <p className="text-body text-primary/80">
              {t('page.about.history.paragraph3Before')}<strong>{t('page.about.history.paragraph3Strong')}</strong>{t('page.about.history.paragraph3After')}
            </p>
          </div>
          <div className="w-full xl:w-2/5 shrink-0">
            <img
              loading="lazy"
              src="/images/design/groupe-jeune-2.webp"
              alt={t('page.about.history.photoAlt')}
              className="w-full h-96 object-cover rounded-2xl"
            />
          </div>
        </div>
      </Section>

      {/* ── Nos valeurs — scroll horizontal jusqu'à 1024, grille en 1280+ ── */}
      <Section title={t('page.about.values.title')} id="valeurs" bg="bg-surface-mid">
        {/* ── Mobile + 768 + 1024 — scroll horizontal avec dégradé ── */}
        <div className="relative xl:hidden">
          <div className="absolute right-0 top-0 h-full w-16 bg-gradient-to-l from-surface-mid to-transparent z-10 pointer-events-none" />
          <div className="flex flex-row gap-md overflow-x-auto scroll-pb">
            {VALEURS.map(v => (
              <div key={v.key} className="flex flex-col items-center gap-sm text-center shrink-0 w-[160px]">
                <v.icon className="text-accent-2 text-3xl" />
                <h3 className="h3-style text-primary">{t(`page.about.values.${v.key}.title`)}</h3>
                <p className="text-body text-primary/60">{t(`page.about.values.${v.key}.description`)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Desktop 1280+ — répartition en ligne ── */}
        <div className="hidden xl:flex flex-wrap justify-center gap-md">
          {VALEURS.map(v => (
            <div key={v.key} className="flex flex-col items-center gap-sm text-center w-[18%]">
              <v.icon className="text-accent-2 text-3xl" />
              <h3 className="h3-style text-primary">{t(`page.about.values.${v.key}.title`)}</h3>
              <p className="text-body text-primary/60">{t(`page.about.values.${v.key}.description`)}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Champs d'activité — grille 2 colonnes ── */}
      <Section title={t('page.about.activities.title')} id="champs-activite" subtitle={t('page.about.activities.subtitle')}>
        <div className="grid-cards-2">
          {ACTIVITES.map(key => (
            <div key={key} className="bg-surface-mid rounded-2xl p-6 flex flex-col gap-sm">
              <h3 className="h3-style text-primary">{t(`page.about.activities.${key}.title`)}</h3>
              <p className="text-body text-primary/70">{t(`page.about.activities.${key}.description`)}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Aperçu équipe — membres direction + bureau en carousel ── */}
      <Section
        bg="bg-surface-mid"
        eyebrow={t('page.about.team.eyebrow')}
        id="equipe"
        title={<>{t('page.about.team.title')} <span className="text-accent-2">Sens Solidaires</span></>}
        subtitle={t('page.about.team.subtitle')}
        cta={{ label: t('page.about.team.cta'), href: "/equipe" }}
      >
        <Carousel
          items={[...direction, ...bureau]}
          renderSlide={(m) => (
            <TeamMemberCard
              variant="small"
              nom={m.nom}
              role={m.role}
              avatar={m.avatar_url}
              bg="bg-surface"
            />
          )}
          showPagination={true}
          color="primary"
        />
      </Section>

      {/* ── Transparence — texte + image + lien rapports ── */}
      <Section eyebrow={t('page.about.transparency.eyebrow')} id="rapport-activite" title={t('page.about.transparency.title')}>
        <div className="flex flex-col md:flex-row gap-lg items-center">
          <div className="flex flex-col gap-sm flex-1">
            <p className="text-body text-primary/80">
              {t('page.about.transparency.text')}
            </p>
            <Button to="/rapports-activite" label={t('page.about.transparency.cta')} variant="secondary" />
          </div>
          <div className="w-full md:w-2/5 shrink-0">
            <img
              loading="lazy"
              src="/images/placeholders/placeholder-rapport-activite.webp"
              alt={t('page.about.transparency.photoAlt')}
              className="w-full h-64 object-cover rounded-2xl"
            />
          </div>
        </div>
      </Section>

      <ScrollToTop />
    </div>
  )
}

export default APropos