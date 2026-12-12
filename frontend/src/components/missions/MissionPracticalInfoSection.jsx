// MissionPracticalInfoSection.jsx
// Page mission — section « Infos pratiques » : santé, démarches, guide du volontaire, lien du ministère.

import Button from '../ui/Button'
import LignesToPuces from '../ui/LignesToPuces'

// ── Langue (tâche 135) : textes dans i18n/pages/missionDetail.js
import useTranslation from '../../i18n/useTranslation'
import { isFrenchDocument } from '../../i18n/contentLanguage'

function MissionPracticalInfoSection({ mission, guidePdf, bg }) {
  const { t, lang } = useTranslation()
  const tp = key => t(`page.missionDetail.practical.${key}`)
  return (
    <section id="infos-pratiques" className={`padding-y padding-x ${bg}`}>
      <h2 className="h2-style text-primary">{tp('title')}</h2>
      <p className="text-body text-primary/60 mb-8">
        {tp('intro')}
      </p>
      <div className="flex flex-col lg:flex-row gap-md">

        {/* Infos santé — lignes saisies dans le dashboard → puces */}
        {mission.health_info && (
          <div className="flex-1 bg-surface rounded-xl p-6 flex flex-col gap-md">
            <h3 className="h3-style text-primary mb-0">{tp('healthTitle')}</h3>
            <LignesToPuces texte={mission.health_info} />
          </div>
        )}

        {/* Infos administratives — lignes saisies dans le dashboard → puces */}
        {mission.admin_info && (
          <div className="flex-1 bg-surface rounded-xl p-6 flex flex-col gap-md">
            <h3 className="h3-style text-primary mb-0">{tp('adminTitle')}</h3>
            <LignesToPuces texte={mission.admin_info} />
          </div>
        )}

      </div>

      {/* Guide + lien ministère */}
      <div className="mt-8 flex flex-col lg:flex-row gap-md">
        <div className="flex-1 bg-surface rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-sm">
          <div>
            <h3 className="h3-style text-primary mb-0">{tp('guideTitle')}</h3>
            <p className="text-body text-primary/60">{tp('guideText')}</p>
          </div>
          {guidePdf
            ? <Button href={guidePdf.file_url} label={isFrenchDocument(lang, guidePdf) ? `${tp('download')} (${t('common.inFrench')})` : tp('download')} variant="secondary" />
            : <Button label={tp('download')} variant="secondary" disabled />
          }
        </div>
        <div className="flex-1 bg-surface rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-sm">
          <div>
            <h3 className="h3-style text-primary mb-0">{tp('officialTitle')}</h3>
            <p className="text-body text-primary/60">{tp('officialText')}</p>
          </div>
          <Button href={mission.ministry_url || 'https://www.diplomatie.gouv.fr'} label={tp('consult')} variant="secondary" />
        </div>
      </div>
    </section>
  )
}

export default MissionPracticalInfoSection
