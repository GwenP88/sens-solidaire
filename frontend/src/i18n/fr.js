// i18n/fr.js
// Textes fixes du site public en français (langue de référence). Toute clé ajoutée ici doit l'être aussi dans en.js.
// Les contenus saisis dans le dashboard (missions, articles…) ne sont pas ici : ils viennent de la base.

const fr = {
  // ── Commun ───────────────────────────────────────────────────────────
  common: {
    newTab: 'nouvel onglet',
    skipToContent: 'Aller au contenu',
    switchToEn: 'English version',
    switchToFr: 'Version française',
    previous: 'Élément précédent',
    next: 'Élément suivant',
    close: 'Fermer',
    backToTop: 'Retour en haut de page',
    // Langue d'un document quand elle diffère de celle du site (tâche 135) : affichée entre parenthèses
    inFrench: 'PDF en français',
    inEnglish: 'PDF en anglais',
    loading: 'Chargement...',
  },

  // ── Référencement par défaut (accueil, pages sans titre propre) ──────
  seo: {
    defaultTitle: 'Volontariat et solidarité internationale',
    defaultDescription: "Sens Solidaires, association de volontariat international : missions humanitaires et environnementales, actions éducatives et solidaires en France et à l'étranger.",
  },

  // ── Barre de navigation ──────────────────────────────────────────────
  nav: {
    home: 'Accueil',
    missions: 'Nos missions',
    destinations: 'Destinations',
    allMissions: 'Toutes les missions',
    otherWays: "S'engager autrement",
    serviceCivique: 'Service Civique',
    groupeJeunes: 'Groupe jeunes',
    congeSolidaire: 'Congé de solidarité',
    about: 'À propos',
    association: 'Notre association',
    team: 'Notre équipe',
    impact: 'Notre impact',
    education: 'Éducation & sensibilisation',
    media: 'Médias & actualités',
    contact: 'Contact',
    donate: 'Faire un don',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
  },

  // ── Pied de page ─────────────────────────────────────────────────────
  footer: {
    discover: 'Découvrir',
    engage: "S'engager",
    contactUs: 'Nous contacter',
    links: {
      home: 'Accueil',
      missions: 'Nos missions',
      impact: 'Notre impact',
      education: 'Actions éducatives',
      media: 'Médias & actualités',
      about: 'À propos',
      goOnMission: 'Partir en mission',
      donate: 'Faire un don',
      join: "Adhérer à l'association",
    },
    brand: {
      tagline: 'Une association engagée pour un monde plus solidaire et durable.',
      text: 'Sur le terrain, nous agissons aux côtés des communautés locales pour un impact positif et durable.',
    },
    contacts: {
      nice: 'Antenne en France - Maison des associations',
      annemasse: 'Annexe Française',
      geneve: 'Antenne Suisse - Maison Internationale des associations',
    },
    cta: {
      title: 'Chaque action peut changer une vie.',
      line1: 'Rejoignez-nous sur le terrain ou soutenez nos projets.',
      line2: 'Ensemble, construisons un avenir plus solidaire.',
      goOnMission: 'Je pars en mission →',
      donate: 'Je fais un don →',
      contact: 'Nous contacter →',
    },
    legal: {
      copyright: '© 2026 Sens Solidaires. Tous droits réservés.',
      mentions: 'Mentions légales',
      privacy: 'Confidentialité',
      cookies: 'Cookies',
    },
  },

  // ── Bandeau cookies ──────────────────────────────────────────────────
  cookies: {
    region: 'Consentement aux cookies',
    message: "Ce site utilise des cookies strictement nécessaires à son fonctionnement. Aucun cookie publicitaire ou de tracking n'est utilisé.",
    learnMore: 'En savoir plus',
    refuse: 'Refuser',
    accept: 'Accepter',
  },

  // ── Chiffres clés (accueil) ──────────────────────────────────────────
  stats: {
    actions: 'Actions réalisées',
    beneficiaries: 'Bénéficiaires',
    years: "Ans d'expérience",
    youth: 'Jeunes sensibilisés',
    trees: 'Arbres plantés',
  },

  // ── Articles (Médias & actualités) ───────────────────────────────────
  media: {
    source: 'Source : {value}',
    author: 'Auteur : {value}',
    readTime: '{count} min de lecture',
    readMore: 'Lire la suite →',
    readMoreLabel: 'Lire la suite : {title}',
    consult: 'Consulter →',
    consultLabel: 'Consulter : {title} (nouvel onglet)',
    audio: 'Extrait audio',
    documents: 'Documents',
    downloadPdf: 'Télécharger le PDF',
    viewLink: 'Voir le lien',
    images: 'En images',
    imagesAndVideos: 'En images et en vidéos',
    closeVideo: 'Fermer la vidéo',
    article: 'Article',
    loading: 'Chargement...',
    loadError: "Impossible d'afficher cet article. Vérifiez votre connexion et réessayez.",
  },

  // ── Éléments communs aux formulaires publics ─────────────────────────
  forms: {
    firstName: 'Prénom',
    lastName: 'Nom',
    requiredFields: '* Champs obligatoires',
    privacyPolicy: 'politique de confidentialité',
    firstNameRequired: 'Le prénom est obligatoire.',
    lastNameRequired: 'Le nom est obligatoire.',
  },

  // ── Formulaire de contact ────────────────────────────────────────────
  // Les valeurs des sujets restent en français (texte de l'e-mail reçu par l'association) : seuls les libellés sont traduits.
  contactForm: {
    email: 'Email',
    subject: 'Sujet',
    message: 'Message',
    subjectPlaceholder: 'Sélectionnez un sujet',
    subjects: {
      mission: 'Mission de volontariat',
      serviceCivique: 'Service civique',
      groupeJeunes: 'Voyage groupe jeune',
      congeSolidaire: 'Congé de solidarité',
      don: 'Faire un don',
      partenariat: 'Partenariat',
      autre: 'Autre',
    },
    emailRequired: "L'email est obligatoire.",
    emailInvalid: "Le format de l'email n'est pas valide.",
    subjectRequired: 'Sélectionnez un sujet.',
    messageRequired: 'Le message est obligatoire.',
    rgpdRequired: 'Le consentement RGPD est obligatoire pour envoyer votre message.',
    rgpdBefore: "J'accepte que mes données soient utilisées pour traiter ma demande conformément à la ",
    successTitle: 'Message envoyé ✓',
    successText: 'Nous vous répondrons dans les plus brefs délais.',
    sendAnother: 'Envoyer un autre message',
    genericError: 'Une erreur est survenue. Veuillez réessayer.',
    sending: 'Envoi en cours...',
    submit: 'Envoyer le message →',
  },

  // ── Formulaire de témoignage ─────────────────────────────────────────
  testimonialForm: {
    type: 'Type de mission',
    typePlaceholder: 'Sélectionnez un type',
    types: {
      individuel: 'Volontariat individuel',
      service_civique: 'Service civique',
      groupe_jeunes: 'Groupe jeune',
      conge_solidaire: 'Congé de solidarité',
    },
    destination: 'Destination',
    destinationPlaceholder: 'Sélectionnez une destination',
    quote: 'Votre témoignage * — {count}/280 caractères',
    photo: 'Photo (optionnel)',
    photoPreview: 'Aperçu de la photo',
    photoHelp: 'Formats acceptés : JPG, PNG, WEBP • Taille maximale : 5 Mo',
    typeRequired: 'Sélectionnez un type de mission.',
    destinationRequired: 'Sélectionnez une destination.',
    quoteRequired: 'Le témoignage est obligatoire.',
    rgpdRequired: 'Le consentement RGPD est obligatoire pour envoyer votre témoignage.',
    rgpdBefore: "J'autorise Sens Solidaires à publier mon témoignage et, le cas échéant, la photographie que je transmets, sur son site internet après validation. Je peux retirer mon consentement à tout moment en contactant l'association. Consultez notre ",
    submitError: "Votre témoignage n'a pas pu être envoyé. Vérifiez votre connexion, puis réessayez.",
    thanks: 'Merci pour votre témoignage !',
    pending: 'Votre message sera publié après validation par notre équipe.',
    close: 'Fermer',
    cancel: 'Annuler',
    submit: 'Envoyer mon témoignage →',
  },

  // ── Page introuvable (adresse inconnue, contenu supprimé ou mis en pause) ──
  notFound: {
    title: 'Page introuvable',
    text: "La page que vous cherchez n'existe pas ou n'est plus en ligne. Elle a peut-être été déplacée ou supprimée.",
    backHome: "Retour à l'accueil",
    backMissions: 'Voir toutes les missions',
    backImpact: 'Voir toutes les actions',
    backMedia: 'Voir tous les articles',
  },
}

export default fr
