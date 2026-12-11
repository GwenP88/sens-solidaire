// MissionCostSection.jsx
// Page mission — section « Coût & durée » : tarifs, inclus / non inclus, boutons, répartition des frais.

import Button from '../ui/Button'
import LignesToPuces from '../ui/LignesToPuces'
import { IconClock, IconMoney, IconCheck, IconTimes } from '../../utils/icons'

function MissionCostSection({ mission, bg }) {
  return (
    <section id="cout" className={`padding-y padding-x ${bg}`}>
      <h2 className="h2-style text-primary">Durée du séjour & participation</h2>
      <p className="text-body text-primary/60 mb-8">
        Choisissez la durée de séjour qui correspond le mieux à vos disponibilités et à votre projet d'engagement.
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
                    <IconClock className="text-accent" /> Durée
                  </span>
                </th>
                <th className="text-right py-2 text-primary font-semibold">
                  <span className="flex items-center justify-end gap-xs">
                    <IconMoney className="text-accent" /> Prix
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
                      {p.price > 0 ? `${p.price} €` : 'Nous contacter'}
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
              <IconCheck className="text-accent-2" /> Inclus
            </h3>
            <LignesToPuces texte={mission.included} />
          </div>
        )}

        {/* Non inclus */}
        {mission.not_include && (
          <div className="bg-accent/10 rounded-xl p-4">
            <h3 className="h3-style text-primary flex items-center gap-xs mb-0">
              <IconTimes className="text-accent" /> Non inclus
            </h3>
            <LignesToPuces texte={mission.not_include} />
          </div>
        )}

      </div>

      {/* Boutons — 2 colonnes égales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-md mt-6">
        <div className="p-4 flex flex-col gap-sm">
          <h3 className="h3-style text-primary mb-0">Prêt à vous engager ?</h3>
          <Button href={mission.helloasso_url} label="Je pars en mission →" variant="primary" fullWidth />
        </div>
        <div className="p-4 flex flex-col gap-sm">
          <h3 className="h3-style text-primary mb-0">Besoin de plus d'informations ?</h3>
          <Button to="/contact" label="Nous contacter →" variant="secondary" fullWidth />
        </div>
      </div>

      {/* Répartition des frais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-md pt-6 mt-6 border-t border-surface-dark">
        <div className="flex flex-col gap-sm">
          <h3 className="h3-style text-primary mb-0">À quoi servent les frais de mission ?</h3>
          <p className="text-body text-primary/60">
            Chez Sens Solidaires, nous avons à cœur de vous informer en toute transparence sur l'utilisation des fonds qui soutiennent nos actions sur le terrain.
          </p>
        </div>
        <div className="bg-accent-2/10 rounded-xl p-4">
          <p className="text-stat text-accent-2">30 – 40 %</p>
          <p className="text-body text-primary/60 mt-2">
            Préparation des missions, accompagnement des volontaires, suivi des projets et fonctionnement de l'association.
          </p>
        </div>
        <div className="bg-accent-2/10 rounded-xl p-4">
          <p className="text-stat text-accent-2">60 – 70 %</p>
          <p className="text-body text-primary/60 mt-2">
            Reversés aux partenaires locaux : hébergement, repas, transports, équipes locales et projets terrain.
          </p>
        </div>
      </div>

      {/* Mention fiscale */}
      <p className="text-mention text-primary/40 mt-6">
        Conformément aux articles 200 et 238 bis du CGI, 66 % du montant engagé est déductible de vos impôts. Un reçu fiscal vous sera délivré à l'issue de votre mission.
      </p>

    </section>
  )
}

export default MissionCostSection
