// footerData.js
// Données du Footer — liens, réseaux sociaux, contacts
// Centralisé ici pour éviter la duplication entre les 3 versions responsive du Footer
// labelKey : clé du texte dans i18n/fr.js et en.js (tâche 135) ; adresses postales et e-mail non traduits

import { IconYoutube, IconLinkedin, IconInstagram, IconFacebook, IconTikTok } from './icons'

// ── Colonne "Découvrir" ──
export const DECOUVRIR_LINKS = [
  { labelKey: 'footer.links.home', href: '/' },
  { labelKey: 'footer.links.missions', href: '/missions' },
  { labelKey: 'footer.links.impact', href: '/notre-impact' },
  { labelKey: 'footer.links.education', href: '/education-sensibilisation' },
  { labelKey: 'footer.links.media', href: '/medias-et-actualites' },
  { labelKey: 'footer.links.about', href: '/a-propos' },
]

// ── Colonne "S'engager" ──
export const ENGAGER_LINKS = [
  { labelKey: 'footer.links.goOnMission', href: '/missions' },
  // /don et /adhesion n'existaient pas (page vide) : le don et l'adhésion sont tous deux sur /soutenir
  { labelKey: 'footer.links.donate', href: '/soutenir' },
  { labelKey: 'footer.links.join', href: '/soutenir' },
]

// ── Réseaux sociaux — `name` sert de texte pour les lecteurs d'écran (l'icône seule n'est pas lue) ──
export const SOCIAL_LINKS = [
  { name: 'YouTube', icon: IconYoutube, href: 'https://www.youtube.com/channel/UC4lhQB-8zXiZJvD-kQS-q4A/featured' },
  { name: 'LinkedIn', icon: IconLinkedin, href: 'https://www.linkedin.com/company/sens-solidaires/' },
  { name: 'Instagram', icon: IconInstagram, href: 'https://www.instagram.com/sens_solidaires/' },
  { name: 'Facebook', icon: IconFacebook, href: 'https://www.facebook.com/Sensolidaires' },
  { name: 'TikTok', icon: IconTikTok, href: 'https://www.tiktok.com/@sensolidaires?lang=fr&is_copy_url=1&is_from_webapp=v1' },
]

// ── Contacts — 3 adresses (lien Google Maps) + email ──
export const CONTACTS = [
  {
    type: 'address',
    href: 'https://maps.google.com/?q=3bis+rue+de+Guigonis+06300+Nice',
    labelKey: 'footer.contacts.nice',
    detail: '3bis rue de Guigonis, 06300 Nice',
  },
  {
    type: 'address',
    href: 'https://maps.google.com/?q=Cite+Solidarite+Internationale+74100+Annemasse',
    labelKey: 'footer.contacts.annemasse',
    detail: 'Cité de la Solidarité Internationale, 74100 Annemasse',
  },
  {
    type: 'address',
    href: 'https://maps.google.com/?q=15+rue+des+Savoises+1205+Geneve',
    labelKey: 'footer.contacts.geneve',
    detail: '15 rue des Savoises, 1205 Genève',
  },
  {
    type: 'email',
    href: 'mailto:contact@sensolidaire.org',
    label: 'contact@sensolidaire.org',
  },
]