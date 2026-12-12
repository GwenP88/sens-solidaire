// MissionCostSection.jsx
// Page mission — section « Coût & durée » : tarifs, inclus / non inclus, boutons, répartition des frais.

import Button from '../ui/Button'
import LignesToPuces from '../ui/LignesToPuces'
import { IconClock, IconMoney, IconCheck, IconTimes } from '../../utils/icons'

// ── Langue (tâche 135) : textes dans i18n/pages/missionDetail.js
import useTranslation from '../../i18n/useTranslation'

function MissionCostSection({ mission, bg }) {
  const { t } = useTranslation()
  const tp = (key, vars) => t(`page.missionDetail.cost.${key}`, vars)
  return (
    <section id="cout" className={`padding-y padding-x ${bg}`}>
      <h2 className="h2-style text-primary">{tp('title')}</h2>
      <p className="text-body text-primary/60 mb-8">
        {tp('intro')}
      </p>

      {/* Tableau tarifs + Inclus + Non inclus — 3 colonnes égales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-md items-stretch">

        {/* Tableau tarifs */}
        <div className="flex flex-col bg-surface rounded-xl p-4">
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-dark">
                <th className="text-left py-2 text-primary font-semibold">
                  <span className="flex items-center gap-xs">
                    <IconClock className="text-accent" /> {tp('duration')}
                  </span>
                </th>
                <th className="text-right py-2 text-primary font-semibold">
                  <span className="flex items-center justify-end gap-xs">
                    <IconMoney className="text-accent" /> {tp('price')}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {mission.pricing
                .sort((a, b) => a.display_order - b.display_order)
                .map((p) => (
                  <tr key={p.id} className="border-b border-surface-dark/50">
                    <td className="py-3 text-body text-primary/80">{p.duration_label}</td>
                    <td className="py-3 text-right text-body font-semibold text-primary">
                      {p.price > 0 ? tp('priceValue', { price: p.price }) : tp('priceOnRequest')}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Inclus */}
        {mission.included && (
          <div className="bg-accent-2/10 rounded-xl p-4">
            <h3 className="h3-style text-primary flex items-center gap-xs mb-0">
              <IconCheck className="text-accent-2" /> {tp('included')}
            </h3>
            <LignesToPuces texte={mission.included} />
          </div>
        )}

        {/* Non inclus */}
        {mission.not_include && (
          <div className="bg-accent/10 rounded-xl p-4">
            <h3 className="h3-style text-primary flex items-center gap-xs mb-0">
              <IconTimes className="text-accent" /> {tp('notIncluded')}
            </h3>
            <LignesToPuces texte={mission.not_include} />
          </div>
        )}

      </div>

      {/* Boutons — 2 colonnes égales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-md mt-6">
        <div className="p-4 flex flex-col gap-sm">
          <h3 className="h3-style text-primary mb-0">{tp('readyTitle')}</h3>
          <Button href={mission.helloasso_url} label={tp('readyButton')} variant="primary" fullWidth />
        </div>
        <div className="p-4 flex flex-col gap-sm">
          <h3 className="h3-style text-primary mb-0">{tp('moreInfoTitle')}</h3>
          <Button to="/contact" label={tp('contactButton')} variant="secondary" fullWidth />
        </div>
      </div>

      {/* Répartition des frais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-md pt-6 mt-6 border-t border-surface-dark">
        <div className="flex flex-col gap-sm">
          <h3 className="h3-style text-primary mb-0">{tp('feesTitle')}</h3>
          <p className="text-body text-primary/60">
            {tp('feesIntro')}
          </p>
        </div>
        <div className="bg-accent-2/10 rounded-xl p-4">
          <p className="text-stat text-accent-2">{tp('feesShare1')}</p>
          <p className="text-body text-primary/60 mt-2">
            {tp('feesText1')}
          </p>
        </div>
        <div className="bg-accent-2/10 rounded-xl p-4">
          <p className="text-stat text-accent-2">{tp('feesShare2')}</p>
          <p className="text-body text-primary/60 mt-2">
            {tp('feesText2')}
          </p>
        </div>
      </div>

      {/* Mention fiscale */}
      <p className="text-mention text-primary/40 mt-6">
        {tp('taxNote')}
      </p>

    </section>
  )
}

export default MissionCostSection
