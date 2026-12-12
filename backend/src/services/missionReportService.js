// missionReportService.js
// Rapports de volontaires : jamais traduits, enregistrés avec leur langue d'origine (language 'fr' | 'en').
import prisma from '../config/db.js'
import { contentLanguage } from '../utils/translation.js'

// ── GET (PUBLIC) ────────────────────────────────────────────────────────
export const getMissionReports = async (filters = {}) => {
  const where = { is_active: true }
  if (filters.type) where.type = filters.type
  if (filters.destination) where.destination = filters.destination
  if (filters.annee) where.annee = Number(filters.annee)

  return await prisma.missionReport.findMany({
    where,
    orderBy: { annee: 'desc' },
  })
}

// ── FIND ALL FOR ADMIN ─────────────────────────────────────────────────
export const findAllForAdmin = async () => {
  return prisma.missionReport.findMany({
    orderBy: { annee: 'desc' },
  })
}

// ── FIND BY ID (ADMIN) ─────────────────────────────────────────────────
export const findById = async (id) => {
  return prisma.missionReport.findUnique({ where: { id } })
}

// ── CREATE ──────────────────────────────────────────────────────────────
export const create = async (data) => {
  return prisma.missionReport.create({
    data: {
      auteur: data.auteur,
      type: data.type,
      destination: data.destination || null,
      annee: data.annee,
      pdf_url: data.pdf_url,
      language: contentLanguage(data.language),
    },
  })
}

// ── UPDATE ──────────────────────────────────────────────────────────────
export const update = async (id, data) => {
  return prisma.missionReport.update({
    where: { id },
    data: {
      auteur: data.auteur,
      type: data.type,
      destination: data.destination,
      annee: data.annee,
      pdf_url: data.pdf_url,
      // Absente de la requête → inchangée
      language: 'language' in data ? contentLanguage(data.language) : undefined,
    },
  })
}

// ── TOGGLE ACTIVE — pause/reprise ───────────────────────────────────────
export const toggleActive = async (id, is_active) => {
  return prisma.missionReport.update({
    where: { id },
    data: { is_active },
  })
}

// ── HARD DELETE ───────────────────────────────────────────────────────────
export const hardDelete = async (id) => {
  return prisma.missionReport.delete({ where: { id } })
}