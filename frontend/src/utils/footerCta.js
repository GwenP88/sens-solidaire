// footerCta.js
// Configuration des boutons du FooterCta selon la route active (labelKey : clé du texte dans i18n/fr.js et en.js)

export const FOOTER_CTA_BUTTONS = {
  default: [
    { labelKey: 'footer.cta.goOnMission', href: '/missions', variant: 'primary' },
    { labelKey: 'footer.cta.donate', href: '/soutenir', variant: 'secondary' },
  ],
  '/soutenir': [
    { labelKey: 'footer.cta.goOnMission', href: '/missions', variant: 'primary' },
    { labelKey: 'footer.cta.contact', href: '/contact', variant: 'secondary' },
  ],
  '/missions': [
    { labelKey: 'footer.cta.donate', href: '/soutenir', variant: 'primary' },
    { labelKey: 'footer.cta.contact', href: '/contact', variant: 'secondary' },
  ],
}

// Routes dynamiques — on vérifie si la route commence par un préfixe
export const FOOTER_CTA_PREFIXES = [
  { prefix: '/missions/', config: '/missions' },
]
export const FOOTER_CTA_ALIASES = {}