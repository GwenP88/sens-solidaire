// rattachement.js
// Rattachement pays (tâche 172D) : page financeurs où le contenu est mis en avant — partagé par les sections Éducation, actions terrain, articles.

// Valeurs de l'enum Prisma `Rattachement` (schema.prisma)
export const RATTACHEMENTS = ['FRANCE', 'SUISSE', 'COMMUN']

// Vide (null / '') accepté : contenu pas encore renseigné.
// L'obligation d'en choisir un est portée par le formulaire du dashboard (au moins une case cochée).
export const isValidRattachement = (value) =>
  value === null || value === undefined || value === '' || RATTACHEMENTS.includes(value)

// Valeur à enregistrer : '' → null (Prisma refuse une chaîne vide pour un enum)
export const toRattachement = (value) => (RATTACHEMENTS.includes(value) ? value : null)

// ── FILTRE DES PAGES PAYS (tâche 172E) ─────────────────────────────────────
// Pays qu'on peut demander dans ?rattachement= : COMMUN n'a pas de page à lui.
export const PAGES_PAYS = ['FRANCE', 'SUISSE']

export const isValidPagePays = (value) => PAGES_PAYS.includes(value)

// Message de l'erreur 400 (lu par le code du site, jamais affiché à la cliente)
export const PAGE_PAYS_ERROR = "Pays demandé inconnu : FRANCE ou SUISSE attendu."

// Condition Prisma : contenus du pays demandé + contenus communs aux deux pays.
// Les contenus sans rattachement (null) ne sortent sur aucune page pays.
export const rattachementWhere = (pays) => ({ rattachement: { in: [pays, 'COMMUN'] } })
