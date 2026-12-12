// Equipe.jsx
// Page équipe — direction, bureau, conseil d'administration, délégations

// ── React
import { useState, useEffect } from 'react'
import useRefreshOnFocus from '../hooks/useRefreshOnFocus'

// ── API
import { fetchTeamMembers, fetchDelegations } from '../services/api'

// ── Composants layout
import HeroPage from '../components/layout/HeroPage'

// ── Composants UI
import ScrollToTop from '../components/ui/ScrollToTop'
import Section from '../components/ui/Section'
import AnchorNav from '../components/navigation/AnchorNav'

// ── Composants métier
import TeamMemberCard from '../components/team/TeamMemberCard'
import DelegationCard from '../components/team/DelegationCard'

// ── Référencement
import useSEO from '../hooks/useSEO'

// ── Langue (tâche 135) : textes dans i18n/pages/team.js
import useTranslation from '../i18n/useTranslation'
import { countryLabel } from '../utils/countryLabel'

// ── Sections de l'AnchorNav : libellés dans i18n/pages/team.js (anchors.<key>), identifiants inchangés
const ANCHOR_SECTIONS = [
  { key: 'direction',   id: 'direction'   },
  { key: 'board',       id: 'bureau'      },
  { key: 'council',     id: 'ca'          },
  { key: 'alsoWithUs',  id: 'egalement'   },
  { key: 'delegations', id: 'delegations' },
]

function Equipe() {
  const { t, lang } = useTranslation()
  // ── Référencement : titre d'onglet, description Google, aperçu réseaux sociaux (tâche 174)
  useSEO({ title: t('page.team.seoTitle'), description: t('page.team.seoDescription') })

  // ── État local — membres par catégorie + délégations
  const [direction, setDirection] = useState([])
  const [bureau, setBureau] = useState([])
  const [ca, setCa] = useState([])
  const [egalement, setEgalement] = useState([])
  const [delegations, setDelegations] = useState([])

  // ── Chargement de toutes les données en parallèle au montage
  const refreshKey = useRefreshOnFocus()
  useEffect(() => {
    fetchTeamMembers('direction').then(setDirection).catch(console.error)
    fetchTeamMembers('bureau').then(setBureau).catch(console.error)
    fetchTeamMembers('ca').then(setCa).catch(console.error)
    fetchTeamMembers('egalement').then(setEgalement).catch(console.error)
    fetchDelegations().then(setDelegations).catch(console.error)
  }, [refreshKey])

  return (
    <div className="bg-surface min-h-screen">

      {/* ── Hero immersif ── */}
      <HeroPage
        image="/images/design/hero/hero-missions.webp"
        title={t('page.team.heroTitle')}
        subtitle={t('page.team.heroSubtitle')}
      />

      {/* ── Navigation par ancre ── */}
      <AnchorNav sections={ANCHOR_SECTIONS.map(({ key, id }) => ({ id, label: t(`page.team.anchors.${key}`) }))} variant="dark" />

      {/* ── Direction — cards larges, 3 colonnes ── */}
      <Section title={t('page.team.sections.direction')} id="direction">
        <div className="grid-cards-3">
          {direction.map(m => (
            <TeamMemberCard
              key={m.id}
              variant="large"
              nom={m.nom}
              role={m.role}
              description={m.description}
              avatar={m.avatar_url}
            />
          ))}
        </div>
      </Section>

      {/* ── Bureau — cards larges, 3 colonnes, fond inversé ── */}
      <Section title={t('page.team.sections.board')} bg="bg-surface-mid" id="bureau">
        <div className="grid-cards-3">
          {bureau.map(m => (
            <TeamMemberCard
              key={m.id}
              variant="large"
              nom={m.nom}
              role={m.role}
              description={m.description}
              avatar={m.avatar_url}
              bg="bg-surface"
            />
          ))}
        </div>
      </Section>

      {/* ── Conseil d'administration — cards compactes, 4 colonnes ── */}
      <Section title={t('page.team.sections.council')} id="ca">
        <div className="grid-cards-4">
          {ca.map(m => (
            <TeamMemberCard
              key={m.id}
              variant="small"
              nom={m.nom}
              role={m.role}
              avatar={m.avatar_url}
            />
          ))}
        </div>
      </Section>

      {/* ── Également à nos côtés — cards compactes, 4 colonnes, fond inversé ── */}
      <Section title={t('page.team.sections.alsoWithUs')} bg="bg-surface-mid" id="egalement">
        <div className="grid-cards-4">
          {egalement.map(m => (
            <TeamMemberCard
              key={m.id}
              variant="small"
              nom={m.nom}
              role={m.role}
              avatar={m.avatar_url}
              bg="bg-surface"
            />
          ))}
        </div>
      </Section>

      {/* ── Délégations — cards immersives, 4 colonnes ── */}
      <Section title={t('page.team.sections.delegations')} id="delegations">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-md">
          {delegations.map(d => (
            <DelegationCard
              key={d.id}
              pays={countryLabel(d, lang, 'pays')}
              flag={`https://flagcdn.com/w40/${d.flag_code}.png`}
              image={d.image_url}
              lieu={d.lieu}
              contacts={d.contacts}
            />
          ))}
        </div>
      </Section>

      <ScrollToTop />
    </div>
  )
}

export default Equipe