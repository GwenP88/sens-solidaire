// EducationSection.jsx
// Une section Éducation complète (texte, « Informations pratiques », cartes atelier + modale, galerie photos) :
// même rendu sur la page Éducation et sur les pages /france et /suisse (tarif dans la devise du pays).

// ── React
import { useState } from 'react'

// ── Composants UI
import Button from '../ui/Button'
import Section from '../ui/Section'
import Modal from '../ui/Modal'
import Carousel from '../ui/Carousel'
import GaleriePhotos from '../ui/GaleriePhotos'
import TexteMisEnForme from '../ui/TexteMisEnForme'

// ── Composants métier
import EducationCard from './EducationCard'

// ── Utils
import { formatAudience, formatPublic, formatPrice } from '../../utils/education'

// ── Langue (tâche 135) : textes dans i18n/pages/education.js
import useTranslation from '../../i18n/useTranslation'
import { isFrenchFile } from '../../i18n/contentLanguage'

// ── Bouton : page du site (Link), autre site ou document importé (nouvel onglet)
const isExternal = (url) => /^https?:\/\//i.test(url) || url.startsWith('/uploads/')

// ── Bouton à côté du titre de chaque section : toujours « Nous contacter » (fixe, pas géré dans le dashboard)
const CONTACT_HREF = '/contact'

// ── Encadré « Informations pratiques » — n'affiche que ce qui est rempli
// Boutons de la section (2 au maximum) : le 1er mis en avant (primary), le 2e en secondary
function InfoSidebar({ section, devise, bg }) {
  const { t, lang } = useTranslation()
  const audience = formatAudience(section.audience, t)
  const price = formatPrice(section, devise)
  const buttons = section.buttons || []

  if (!audience && !price && buttons.length === 0) return null

  return (
    <aside className={`lg:sticky lg:top-24 self-start ${bg} rounded-2xl p-6 flex flex-col gap-md`}>
      <h3 className="h3-style text-primary mb-0">{t('page.education.practicalInfo')}</h3>

      {audience && (
        <div className="flex flex-col gap-xs">
          <span className="text-eyebrow text-primary/90">{t('page.education.audienceLabel')}</span>
          <p className="text-body text-primary/90">{audience}</p>
        </div>
      )}

      {price && (
        <div className="flex flex-col gap-xs">
          <span className="text-eyebrow text-primary/90">{t('page.education.priceLabel')}</span>
          <p className="text-stat text-primary">{price}</p>
          {section.price_detail && <p className="text-caption text-primary/90">{section.price_detail}</p>}
        </div>
      )}

      {buttons.length > 0 && (
        <div className="flex flex-col gap-sm">
          {buttons.map((button, i) => {
            const variant = i === 0 ? 'primary' : 'secondary'
            // Document sans version anglaise sur le site anglais : « (PDF in French) » (tâche 135)
            const label = isFrenchFile(lang, button, 'file_url') ? `${button.label} (${t('common.inFrench')})` : button.label
            return isExternal(button.file_url)
              ? <Button key={button.id} href={button.file_url} label={label} variant={variant} fullWidth />
              : <Button key={button.id} to={button.file_url} label={button.label} variant={variant} fullWidth />
          })}
        </div>
      )}
    </aside>
  )
}

// ── Modale ouverte au clic sur une carte : texte complet + fiche PDF
function EducationItemModal({ item, onClose }) {
  const { t, lang } = useTranslation()
  // Codes de public des cartes (primaire, college_lycee…), différents de ceux des sections
  const audience = item?.public ? formatPublic(item.public, t) : ''

  return (
    <Modal isOpen={Boolean(item)} onClose={onClose} title={item?.title}>
      {item && (
        <div className="flex flex-col gap-md">
          <p className="text-eyebrow text-accent-2 text-center mb-0">
            {item.type}{audience && ` — ${audience}`}
          </p>
          <TexteMisEnForme texte={item.content} />
          {item.external_url && (
            <div className="flex justify-center">
              <Button
                href={item.external_url}
                label={isFrenchFile(lang, item, 'external_url') ? `${t('page.education.downloadSheet')} (${t('common.inFrench')})` : t('page.education.downloadSheet')}
                variant="primary"
              />
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}

// Props :
//   section : section venue de l'API (avec items, images, buttons)
//   index   : position dans la liste — les fonds alternent (pair : surface, impair : surface-mid)
//   devise  : 'EUR' | 'CHF' sur une page pays, absente sur la page Éducation (les deux tarifs)
function EducationSection({ section, index, devise = null }) {
  const { t } = useTranslation()
  const isEven = index % 2 === 0
  const bg = isEven ? 'bg-surface' : 'bg-surface-mid'
  const sidebarBg = isEven ? 'bg-surface-mid' : 'bg-surface'
  const images = section.images || []
  const items = section.items || []

  // Carte dont le texte complet est affiché (null = modale fermée)
  const [openItem, setOpenItem] = useState(null)

  return (
    <Section id={section.slug} bg={bg} eyebrow={section.eyebrow} title={section.title} cta={{ label: t('page.education.contactUs'), href: CONTACT_HREF }}>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg items-start">
        {/* Texte — 2/3 */}
        <div className="lg:col-span-2">
          <TexteMisEnForme texte={section.content} />
        </div>
        {/* Informations pratiques — 1/3 */}
        <InfoSidebar section={section} devise={devise} bg={sidebarBg} />
      </div>

      {/* Cartes (ateliers…) */}
      {items.length > 0 && (
        <div className="mt-10">
          <Carousel
            items={items}
            showPagination={true}
            color="primary"
            renderSlide={(item) => <EducationCard item={item} onOpen={setOpenItem} />}
          />
        </div>
      )}

      {/* Une seule modale par section, hors du carrousel (Swiper décalerait une modale ouverte dans une slide) */}
      <EducationItemModal item={openItem} onClose={() => setOpenItem(null)} />

      {/* Photos (gérées dans la page Galerie du dashboard) — h3 : la section a déjà son titre h2 */}
      {images.length > 0 && (
        <div className="mt-16">
          <GaleriePhotos
            images={images}
            headingLevel="h3"
            title={t('page.education.galleryTitle')}
            subtitle={t('page.education.gallerySubtitle')}
          />
        </div>
      )}

    </Section>
  )
}

export default EducationSection
