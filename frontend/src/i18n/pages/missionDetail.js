// i18n/pages/missionDetail.js
// Textes fixes — Page détail d'une mission (pages/MissionDetail.jsx) et ses sections (coût, comment partir, infos pratiques). Français et anglais côte à côte (mêmes clés), pour la relecture.

export default {
  fr: {
    loading: 'Chargement...',

    // ── Menu d'ancres
    anchors: {
      description: 'La mission',
      roleProgramme: 'Rôle & Programme',
      locations: 'Lieux partenaires',
      impact: 'Impact terrain',
      cost: 'Coût & durée',
      howToGo: 'Comment partir',
      practical: 'Infos pratiques',
      testimonials: 'Témoignages',
      gallery: 'Galerie',
    },

    // ── Description
    volunteersTitle: 'De nombreux volontaires ont déjà sauté le pas…',
    volunteersText: "Découvrez la satisfaction de participer à des projets porteurs de sens. Que vous soyez étudiant, en activité ou retraité, aucun diplôme particulier n'est requis : nous recherchons avant tout des personnes motivées, ouvertes aux autres et désireuses de s'engager.",

    // ── Rôle et programme
    roleTitle: 'Votre rôle sur le terrain',
    roleIntro: 'Au cours de votre mission, vous pourrez participer à différentes actions selon les besoins du terrain :',
    programmeTitle: 'Programme de volontariat',
    programmeNote: 'La nature exacte de la mission dépendra des priorités du moment sur le terrain.',

    // ── Lieux partenaires
    locationsTitle: 'Nos lieux partenaires',
    locationsText: 'Nos partenaires locaux sont au cœur de chaque mission. Engagés dans la protection de la biodiversité et le développement des communautés, ils accueillent les volontaires et les accompagnent tout au long de leur expérience.',

    // ── Impact terrain
    impactTitle: 'Votre impact sur le terrain',
    impactText: 'Depuis plus de 20 ans, des centaines de volontaires mettent leur temps, leur énergie et leurs compétences au service de projets portés par nos partenaires locaux.',
    impactButton: 'Voir toutes les actions →',

    // ── Témoignages
    testimonialsTitle: "Ils ont vécu l'aventure, découvrez leurs témoignages",
    testimonialsText: 'Chaque mission est une expérience unique. Découvrez les récits de volontaires partis avant vous.',
    seeAllTestimonials: 'Voir tous les témoignages →',
    shareTestimonial: 'Vous êtes partis en mission ? Racontez-nous →',
    shareModalTitle: 'Partager votre témoignage',

    // ── Galerie
    galleryTitle: "Plongez dans l'aventure",
    gallerySubtitle: "Explorez la mission à travers les images de nos volontaires et découvrez l'environnement, les projets et les expériences qui vous attendent sur le terrain.",

    // ── Section « Coût & durée » (components/missions/MissionCostSection.jsx)
    cost: {
      title: 'Durée du séjour & participation',
      intro: "Choisissez la durée de séjour qui correspond le mieux à vos disponibilités et à votre projet d'engagement.",
      duration: 'Durée',
      price: 'Prix',
      priceValue: '{price} €',
      priceOnRequest: 'Nous contacter',
      included: 'Inclus',
      notIncluded: 'Non inclus',
      readyTitle: 'Prêt à vous engager ?',
      readyButton: 'Je pars en mission →',
      moreInfoTitle: "Besoin de plus d'informations ?",
      contactButton: 'Nous contacter →',
      feesTitle: 'À quoi servent les frais de mission ?',
      feesIntro: "Chez Sens Solidaires, nous avons à cœur de vous informer en toute transparence sur l'utilisation des fonds qui soutiennent nos actions sur le terrain.",
      feesShare1: '30 – 40 %',
      feesText1: "Préparation des missions, accompagnement des volontaires, suivi des projets et fonctionnement de l'association.",
      feesShare2: '60 – 70 %',
      feesText2: 'Reversés aux partenaires locaux : hébergement, repas, transports, équipes locales et projets terrain.',
      taxNote: "Conformément aux articles 200 et 238 bis du CGI, 66 % du montant engagé est déductible de vos impôts. Un reçu fiscal vous sera délivré à l'issue de votre mission.",
    },

    // ── Section « Comment partir » (components/missions/MissionHowToGoSection.jsx)
    howToGo: {
      title: 'Comment partir ?',
      intro: "Nous accueillons des volontaires toute l'année. Ensemble, nous définissons la période de départ la plus adaptée à votre projet, à vos disponibilités et aux besoins de nos partenaires.",
      questionBefore: 'Une question ? Écrivez-nous à',
      questionOr: 'ou utilisez notre',
      contactForm: 'formulaire de contact',
    },

    // ── Section « Infos pratiques » (components/missions/MissionPracticalInfoSection.jsx)
    practical: {
      title: 'Préparer votre départ',
      intro: 'Pour vivre cette expérience dans les meilleures conditions, prenez le temps de préparer votre départ grâce à nos recommandations et informations pratiques.',
      healthTitle: 'Avant le départ : santé & prévention',
      adminTitle: 'Avant de prendre votre envol',
      guideTitle: 'Guide du volontaire',
      guideText: 'Votre guide complet pour préparer votre mission.',
      download: 'Télécharger ↓',
      officialTitle: 'Recommandations officielles',
      officialText: 'Consultez les informations officielles avant votre départ.',
      consult: 'Consulter →',
    },
  },

  en: {
    loading: 'Loading...',

    anchors: {
      description: 'The mission',
      roleProgramme: 'Role & programme',
      locations: 'Partner sites',
      impact: 'Field impact',
      cost: 'Cost & duration',
      howToGo: 'How to go',
      practical: 'Practical information',
      testimonials: 'Testimonials',
      gallery: 'Gallery',
    },

    volunteersTitle: 'Many volunteers have already taken the plunge…',
    volunteersText: 'Discover the satisfaction of taking part in meaningful projects. Whether you are a student, working or retired, no particular qualification is required: above all, we are looking for motivated people who are open to others and keen to get involved.',

    roleTitle: 'Your role on the ground',
    roleIntro: 'During your mission, you can take part in a range of activities depending on needs on the ground:',
    programmeTitle: 'Volunteering programme',
    programmeNote: 'The exact nature of the mission will depend on current priorities on the ground.',

    locationsTitle: 'Our partner sites',
    locationsText: 'Our local partners are at the heart of every mission. Committed to protecting biodiversity and developing their communities, they welcome volunteers and support them throughout their experience.',

    impactTitle: 'Your impact on the ground',
    impactText: 'For more than 20 years, hundreds of volunteers have given their time, energy and skills to projects run by our local partners.',
    impactButton: 'See all field projects →',

    testimonialsTitle: 'They lived the adventure: read their testimonials',
    testimonialsText: 'Every mission is a unique experience. Read the stories of volunteers who went before you.',
    seeAllTestimonials: 'Read all testimonials →',
    shareTestimonial: 'Have you been on a mission? Tell us about it →',
    shareModalTitle: 'Share your testimonial',

    galleryTitle: 'Dive into the adventure',
    gallerySubtitle: 'Explore the mission through our volunteers’ photos and discover the surroundings, the projects and the experiences that await you on the ground.',

    cost: {
      title: 'Length of stay & contribution',
      intro: 'Choose the length of stay that best suits your availability and your volunteering plans.',
      duration: 'Duration',
      price: 'Price',
      priceValue: '€{price}',
      priceOnRequest: 'Contact us',
      included: 'Included',
      notIncluded: 'Not included',
      readyTitle: 'Ready to get involved?',
      readyButton: 'I want to go on a mission →',
      moreInfoTitle: 'Need more information?',
      contactButton: 'Contact us →',
      feesTitle: 'What do the mission fees pay for?',
      feesIntro: 'At Sens Solidaires, we care about telling you openly how the funds that support our work on the ground are used.',
      feesShare1: '30 – 40%',
      feesText1: 'Preparing missions, supporting volunteers, monitoring projects and running the organisation.',
      feesShare2: '60 – 70%',
      feesText2: 'Paid to our local partners: accommodation, meals, transport, local teams and field projects.',
      taxNote: 'For French taxpayers, under articles 200 and 238 bis of the French General Tax Code (CGI), 66% of the amount paid is tax-deductible. A tax receipt will be issued at the end of your mission.',
    },

    howToGo: {
      title: 'How to go?',
      intro: 'We welcome volunteers all year round. Together, we choose the departure period that best suits your project, your availability and the needs of our partners.',
      questionBefore: 'Any questions? Email us at',
      questionOr: 'or use our',
      contactForm: 'contact form',
    },

    practical: {
      title: 'Preparing for your trip',
      intro: 'To enjoy this experience in the best possible conditions, take the time to prepare for your trip with our recommendations and practical information.',
      healthTitle: 'Before you leave: health & prevention',
      adminTitle: 'Before you take off',
      guideTitle: 'Volunteer guide',
      guideText: 'Your complete guide to preparing for your mission.',
      download: 'Download ↓',
      officialTitle: 'Official advice',
      officialText: 'Check the official travel advice before you leave.',
      consult: 'View →',
    },
  },
}
