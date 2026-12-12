// i18n/en.js
// Textes fixes du site public en anglais britannique (décision 75). Mêmes clés que fr.js ; une clé absente s'affiche en français.
// Traduction à faire relire par Delphine avant la mise en ligne de la version anglaise.

const en = {
  // ── Commun ───────────────────────────────────────────────────────────
  common: {
    newTab: 'opens in a new tab',
    skipToContent: 'Skip to content',
    switchToEn: 'English version',
    switchToFr: 'Version française',
    previous: 'Previous item',
    next: 'Next item',
    close: 'Close',
    backToTop: 'Back to top',
    // Langue d'un document quand elle diffère de celle du site (tâche 135) : affichée entre parenthèses
    inFrench: 'PDF in French',
    inEnglish: 'PDF in English',
    loading: 'Loading...',
  },

  // ── Référencement par défaut (accueil, pages sans titre propre) ──────
  seo: {
    defaultTitle: 'International volunteering and solidarity',
    defaultDescription: 'Sens Solidaires, an international volunteering organisation: humanitarian and environmental missions, educational and solidarity projects in France and abroad.',
  },

  // ── Barre de navigation ──────────────────────────────────────────────
  nav: {
    home: 'Home',
    missions: 'Our missions',
    destinations: 'Destinations',
    allMissions: 'All missions',
    otherWays: 'Other ways to get involved',
    serviceCivique: 'Civic Service',
    groupeJeunes: 'Youth groups',
    congeSolidaire: 'Volunteer leave',
    about: 'About us',
    association: 'Our organisation',
    team: 'Our team',
    impact: 'Our impact',
    education: 'Education & awareness',
    media: 'Media & news',
    contact: 'Contact',
    donate: 'Donate',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },

  // ── Pied de page ─────────────────────────────────────────────────────
  footer: {
    discover: 'Discover',
    engage: 'Get involved',
    contactUs: 'Contact us',
    links: {
      home: 'Home',
      missions: 'Our missions',
      impact: 'Our impact',
      education: 'Educational activities',
      media: 'Media & news',
      about: 'About us',
      goOnMission: 'Volunteer abroad',
      donate: 'Donate',
      join: 'Become a member',
    },
    brand: {
      tagline: 'An organisation committed to a fairer and more sustainable world.',
      text: 'On the ground, we work alongside local communities for a positive and lasting impact.',
    },
    contacts: {
      nice: 'France office – Maison des associations',
      annemasse: 'French annex',
      geneve: 'Swiss office – Maison Internationale des associations',
    },
    cta: {
      title: 'Every action can change a life.',
      line1: 'Join us in the field or support our projects.',
      line2: 'Together, let us build a more caring future.',
      goOnMission: 'I want to volunteer →',
      donate: 'I want to donate →',
      contact: 'Contact us →',
    },
    legal: {
      copyright: '© 2026 Sens Solidaires. All rights reserved.',
      mentions: 'Legal notice',
      privacy: 'Privacy',
      cookies: 'Cookies',
    },
  },

  // ── Bandeau cookies ──────────────────────────────────────────────────
  cookies: {
    region: 'Cookie consent',
    message: 'This website only uses cookies that are strictly necessary for it to work. No advertising or tracking cookies are used.',
    learnMore: 'Find out more',
    refuse: 'Decline',
    accept: 'Accept',
  },

  // ── Chiffres clés (accueil) ──────────────────────────────────────────
  stats: {
    actions: 'Projects completed',
    beneficiaries: 'Beneficiaries',
    years: 'Years of experience',
    youth: 'Young people reached',
    trees: 'Trees planted',
  },

  // ── Articles (Médias & actualités) ───────────────────────────────────
  media: {
    source: 'Source: {value}',
    author: 'Author: {value}',
    readTime: '{count} min read',
    readMore: 'Read more →',
    readMoreLabel: 'Read more: {title}',
    consult: 'View →',
    consultLabel: 'View: {title} (opens in a new tab)',
    audio: 'Audio clip',
    documents: 'Documents',
    downloadPdf: 'Download the PDF',
    viewLink: 'Open the link',
    images: 'In pictures',
    imagesAndVideos: 'In pictures and videos',
    closeVideo: 'Close the video',
    article: 'Article',
    loading: 'Loading...',
    loadError: 'This article cannot be displayed. Please check your connection and try again.',
  },

  // ── Éléments communs aux formulaires publics ─────────────────────────
  forms: {
    firstName: 'First name',
    lastName: 'Last name',
    requiredFields: '* Required fields',
    privacyPolicy: 'privacy policy',
    firstNameRequired: 'Please enter your first name.',
    lastNameRequired: 'Please enter your last name.',
  },

  // ── Formulaire de contact ────────────────────────────────────────────
  contactForm: {
    email: 'Email',
    subject: 'Subject',
    message: 'Message',
    subjectPlaceholder: 'Choose a subject',
    subjects: {
      mission: 'Volunteering mission',
      serviceCivique: 'Civic Service',
      groupeJeunes: 'Youth group trip',
      congeSolidaire: 'Volunteer leave',
      don: 'Making a donation',
      partenariat: 'Partnership',
      autre: 'Other',
    },
    emailRequired: 'Please enter your email address.',
    emailInvalid: 'Please enter a valid email address.',
    subjectRequired: 'Please choose a subject.',
    messageRequired: 'Please enter your message.',
    rgpdRequired: 'Please give your consent so that we can send your message.',
    rgpdBefore: 'I agree that my data may be used to handle my request in accordance with the ',
    successTitle: 'Message sent ✓',
    successText: 'We will get back to you as soon as possible.',
    sendAnother: 'Send another message',
    genericError: 'Your message could not be sent. Please check your connection and try again.',
    sending: 'Sending...',
    submit: 'Send message →',
  },

  // ── Formulaire de témoignage ─────────────────────────────────────────
  testimonialForm: {
    type: 'Type of mission',
    typePlaceholder: 'Choose a type',
    types: {
      individuel: 'Individual volunteering',
      service_civique: 'Civic Service',
      groupe_jeunes: 'Youth group',
      conge_solidaire: 'Volunteer leave',
    },
    destination: 'Destination',
    destinationPlaceholder: 'Choose a destination',
    quote: 'Your testimonial * — {count}/280 characters',
    photo: 'Photo (optional)',
    photoPreview: 'Photo preview',
    photoHelp: 'Accepted formats: JPG, PNG, WEBP • Maximum size: 5 MB',
    typeRequired: 'Please choose a type of mission.',
    destinationRequired: 'Please choose a destination.',
    quoteRequired: 'Please write your testimonial.',
    rgpdRequired: 'Please give your consent so that we can send your testimonial.',
    rgpdBefore: 'I authorise Sens Solidaires to publish my testimonial and, where applicable, the photograph I provide on its website after review. I may withdraw my consent at any time by contacting the organisation. Please read our ',
    submitError: 'Your testimonial could not be sent. Please check your connection and try again.',
    thanks: 'Thank you for your testimonial!',
    pending: 'Your message will be published once our team has reviewed it.',
    close: 'Close',
    cancel: 'Cancel',
    submit: 'Send my testimonial →',
  },

  // ── Page introuvable (adresse inconnue, contenu supprimé ou mis en pause) ──
  notFound: {
    title: 'Page not found',
    text: 'The page you are looking for does not exist or is no longer online. It may have been moved or deleted.',
    backHome: 'Back to the home page',
    backMissions: 'See all missions',
    backImpact: 'See all our projects',
    backMedia: 'See all articles',
  },
}

export default en
