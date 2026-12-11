// testimonialLabels.js
// Libellés du dashboard Témoignages & rapports : statuts de modération, types de mission, mois.

export const STATUS_LABELS = {
  pending: 'En attente',
  approved: 'Approuvé',
  rejected: 'Refusé',
}

export const STATUS_STYLES = {
  pending: 'bg-dash-warning/10 text-dash-warning',
  approved: 'bg-dash-success/10 text-dash-success',
  rejected: 'bg-dash-danger/10 text-dash-danger',
}

export const REPORT_TYPE_LABELS = {
  individuel: 'Volontariat individuel',
  service_civique: 'Service civique',
  groupe_jeunes: 'Groupe jeunes',
  conge_solidaire: 'Congé solidaire',
}

// Index 1 à 12 = numéro du mois enregistré en base (Testimonial.mois)
export const MONTH_LABELS = [
  '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
]
