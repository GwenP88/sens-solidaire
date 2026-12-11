// MissionPracticalInfoSection.jsx
// Page mission — section « Infos pratiques » : santé, démarches, guide du volontaire, lien du ministère.

import Button from '../ui/Button'
import LignesToPuces from '../ui/LignesToPuces'

function MissionPracticalInfoSection({ mission, guidePdf, bg }) {
  return (
    <section id="infos-pratiques" className={`padding-y padding-x ${bg}`}>
      <h2 className="h2-style text-primary">Préparer votre départ</h2>
      <p className="text-body text-primary/60 mb-8">
        Pour vivre cette expérience dans les meilleures conditions, prenez le temps de préparer votre départ grâce à nos recommandations et informations pratiques.
      </p>
      <div className="flex flex-col lg:flex-row gap-md">

        {/* Infos santé — lignes saisies dans le dashboard → puces */}
        {mission.health_info && (
          <div className="flex-1 bg-surface rounded-xl p-6 flex flex-col gap-md">
            <h3 className="h3-style text-primary mb-0">Avant le départ : santé & prévention</h3>
            <LignesToPuces texte={mission.health_info} />
          </div>
        )}

        {/* Infos administratives — lignes saisies dans le dashboard → puces */}
        {mission.admin_info && (
          <div className="flex-1 bg-surface rounded-xl p-6 flex flex-col gap-md">
            <h3 className="h3-style text-primary mb-0">Avant de prendre votre envol</h3>
            <LignesToPuces texte={mission.admin_info} />
          </div>
        )}

      </div>

      {/* Guide + lien ministère */}
      <div className="mt-8 flex flex-col lg:flex-row gap-md">
        <div className="flex-1 bg-surface rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-sm">
          <div>
            <h3 className="h3-style text-primary mb-0">Guide du volontaire</h3>
            <p className="text-body text-primary/60">Votre guide complet pour préparer votre mission.</p>
          </div>
          {guidePdf
            ? <Button href={guidePdf.file_url} label="Télécharger ↓" variant="secondary" />
            : <Button label="Télécharger ↓" variant="secondary" disabled />
          }
        </div>
        <div className="flex-1 bg-surface rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-sm">
          <div>
            <h3 className="h3-style text-primary mb-0">Recommandations officielles</h3>
            <p className="text-body text-primary/60">Consultez les informations officielles avant votre départ.</p>
          </div>
          <Button href={mission.ministry_url || 'https://www.diplomatie.gouv.fr'} label="Consulter →" variant="secondary" />
        </div>
      </div>
    </section>
  )
}

export default MissionPracticalInfoSection
