// MissionHowToGoSection.jsx
// Page mission — section « Comment partir » : 7 étapes avec icônes (défilement horizontal sur mobile).

// Lien interne : « /en » ajouté sur les pages anglaises (tâche 135)
import Link from '../../i18n/LocalizedLink'
import {
  IconFlight, IconContact, IconBooking,
  IconPayment, IconContract, IconGuide, IconFileMission,
} from '../../utils/icons'

// ── Langue (tâche 135) : textes dans i18n/pages/missionDetail.js
import useTranslation from '../../i18n/useTranslation'

// Icônes fixes, une par étape, dans l'ordre
const HOW_TO_GO_ICONS = [
  IconFlight, IconContact, IconBooking,
  IconPayment, IconContract, IconGuide, IconFileMission,
]

// L'étape 2 a besoin d'un vrai lien vers /contact — les autres restent du texte simple
function StepText({ step, index }) {
  const { t } = useTranslation()
  if (index !== 1) return step
  return (
    <>
      {t('page.missionDetail.howToGo.questionBefore')}{' '}
      <a href="mailto:contact@sensolidaires.org" className="underline">contact@sensolidaires.org</a>
      {' '}{t('page.missionDetail.howToGo.questionOr')}{' '}
      <Link to="/contact" className="underline">{t('page.missionDetail.howToGo.contactForm')}</Link>.
    </>
  )
}

// Une étape : icône, numéro, texte, puis flèche vers l'étape suivante
// (même contenu sur mobile et sur ordinateur, seule la largeur change)
function Step({ step, index, isLast, widthClass }) {
  const Icon = HOW_TO_GO_ICONS[index]
  return (
    <div className={`flex items-start gap-xs ${widthClass}`}>
      <div className="flex flex-col items-center gap-sm flex-1">
        <div className="w-14 h-14 rounded-full border-2 border-primary/50 flex items-center justify-center shrink-0">
          <Icon className="text-primary/80 text-xl" />
        </div>
        <p className="text-eyebrow text-primary/80 text-center">{String(index + 1).padStart(2, '0')}</p>
        <p className="text-caption text-primary/60 text-center leading-tight"><StepText step={step} index={index} /></p>
      </div>
      {!isLast && (
        <span className="text-primary/40 text-lg mt-4 shrink-0">→</span>
      )}
    </div>
  )
}

function MissionHowToGoSection({ steps, bg }) {
  const { t } = useTranslation()
  return (
    <section id="comment-partir" className={`padding-y padding-x ${bg}`}>
      <h2 className="h2-style text-primary">{t('page.missionDetail.howToGo.title')}</h2>
      <p className="text-body text-primary/60 mb-8">
        {t('page.missionDetail.howToGo.intro')}
      </p>

      {/* Mobile — défilement horizontal */}
      <div className="relative lg:hidden">
        <div className="absolute right-0 top-0 h-full w-16 bg-gradient-to-l from-surface to-transparent z-10 pointer-events-none" />
        <div className="flex flex-row items-start gap-xs overflow-x-auto pb-3">
          {steps.map((step, i) => (
            <Step key={i} step={step} index={i} isLast={i === steps.length - 1} widthClass="shrink-0 min-w-[140px]" />
          ))}
        </div>
      </div>

      {/* Ordinateur — étapes réparties sur la largeur */}
      <div className="hidden lg:flex flex-row items-center gap-xs">
        {steps.map((step, i) => (
          <Step key={i} step={step} index={i} isLast={i === steps.length - 1} widthClass="flex-1" />
        ))}
      </div>
    </section>
  )
}

export default MissionHowToGoSection
