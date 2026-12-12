// src/services/missionService.js
// Logique métier des missions.
// Gère : liste avec filtres, détail par slug, création / modification / pause côté admin.
// Accès aux données : Prisma.
// Choix de conception : la « mise en pause » (is_active = false) est la suppression
// par défaut, car les témoignages référencent la mission via mission_id ; la suppression
// définitive existe aussi, en transaction (tâche 81).

import prisma from "../config/db.js"
import { deriveShortDescription } from '../utils/shortDescription.js'
import { englishFields } from '../utils/translation.js'

// ── VERSION ANGLAISE (tâche 135) ─────────────────────────────────────────────
// Champs anglais acceptés depuis le dashboard, tous facultatifs (vide = repli sur le français).
// short_description_en est déduit de description_en (même repère « --- » qu'en français).
export const MISSION_EN_FIELDS = [
  'title_en', 'short_description_en', 'description_en', 'volunteer_role_en', 'programme_en',
  'included_en', 'not_include_en', 'how_to_go_en', 'admin_info_en', 'health_info_en',
  'role_france_en', 'role_etranger_en', 'competences_en', 'duration_label_en',
  'photo_hero_alt_en', 'photo_section_alt_en',
]

// Description anglaise envoyée → résumé anglais recalculé ; vidée → résumé anglais vidé aussi.
// Un résumé anglais envoyé explicitement (rempli) est gardé tel quel.
const withEnglishSummary = (data) => {
  if (!('description_en' in data) || data.short_description_en) return data
  const short = data.description_en ? deriveShortDescription(data.description_en).shortDescription : null
  return { ...data, short_description_en: short || null }
}

// ── FIND ALL ─────────────────────────────────────────────────────────────────
// Récupère toutes les missions actives avec filtres optionnels
// Paramètres : filters (objet) — peut contenir type et/ou country
// Retourne : tableau de missions

export const findAll = async (filters = {}) => {

  // Construction du filtre WHERE dynamique
  // On n'ajoute un filtre que s'il est fourni dans la requête
  const where = {}
  if (filters.type)    where.type = filters.type
  if (filters.country) where.country = filters.country
  where.is_active = true

  // Requête Prisma
  // findMany → retourne un tableau (vide si aucun résultat, jamais null)
  // On inclut pricing et location pour afficher les infos sur les cards
  const missions = await prisma.mission.findMany({
    where,
    include: {
      pricing: true,
  	  locations: true,
    },
    orderBy: { created_at: "asc" },
})

  return missions
}

// ── FIND ALL FOR ADMIN ───────────────────────────────────────────────────────
// Récupère TOUTES les missions (actives ET inactives) pour le dashboard admin.
// Différence avec findAll : AUCUN filtre is_active → les soft-deleted sont visibles.
// Retourne : tableau de missions (vide si aucune, jamais null)

export const findAllForAdmin = async () => {

  const missions = await prisma.mission.findMany({

    include: {
      pricing: true,
  	  locations: true,
    },
    orderBy: { created_at: "asc" },
  })

  return missions
}

// ── FIND BY ID (ADMIN) ───────────────────────────────────────────────────────
// Récupère une mission complète par son id — pour le formulaire d'édition
// Paramètre : id (number)
// Retourne  : la mission avec ses relations OU throw 404
export const findById = async (id) => {
  const mission = await prisma.mission.findUnique({
    where: { id },
    include: {
      pricing: true,
      locations: true,
    }
  })

  if (!mission) {
    const err = new Error("Mission introuvable")
    err.status = 404
    err.code = "MISSION_NOT_FOUND"
    throw err
  }

  const media = await prisma.media.findMany({
    where: { entity_type: 'mission', entity_id: id },
    orderBy: { display_order: 'asc' },
  })

  return { ...mission, media }
}

// ── FIND BY SLUG ─────────────────────────────────────────────────────────────
// Récupère une mission complète par son slug
// Paramètres : slug (string) — ex: "volontariat-kenya-faune-sauvage"
// Retourne : la mission avec toutes ses relations OU throw 404

export const findBySlug = async (slug) => {

  // Requête Prisma
  // findUnique → retourne null si aucun résultat
  const mission = await prisma.mission.findFirst({
    where: { slug, is_active: true, },
    include: {
      pricing: true,
      locations: true,
      testimonials: {
        where: { status: "approved" }
      }
    }
  })

  if (!mission) {
    const error = new Error("Aucune mission trouvée")
    error.status = 404
    throw error
  }

  // Médias liés à cette mission — PDF (toujours affiché) + galerie
  // (photos "forcées" + les plus récentes, dans la limite de 10 au total)
  const allMedia = await prisma.media.findMany({
    where: { entity_type: 'mission', entity_id: mission.id },
    orderBy: { created_at: 'desc' },
  })

  const pdfMedia = allMedia.filter(m => m.file_type === 'pdf')
  const images = allMedia.filter(m => m.file_type === 'image')
  const forcedImages = images.filter(m => m.force_display)
  const recentImages = images.filter(m => !m.force_display) // déjà triées par date, la plus récente en premier

  const remainingSlots = Math.max(0, 10 - forcedImages.length)
  const displayedImages = [...forcedImages, ...recentImages.slice(0, remainingSlots)]

  const media = [...pdfMedia, ...displayedImages]

  // Formatage des témoignages pour correspondre aux props de TestimonialCard
  return {
    ...mission,
    media,
    testimonials: mission.testimonials.map(t => ({
      ...t,
      quote: t.content,
      name: t.author_name,
      mission: mission.title,
    }))
  }
}

// ── CREATE ───────────────────────────────────────────────────────────────────
// Crée une nouvelle mission en base
// Paramètre : data (objet) — champs DÉJÀ validés par le controller
// Retourne  : la mission créée
// Throw     : 409 si le slug existe déjà (contrainte @unique violée)
export const create = async (data) => {
  const { shortDescription } = deriveShortDescription(data.description)
  try {
    const mission = await prisma.mission.create({
      data: {
        // ⚠️ WHITELIST — chaque champ autorisé est listé UN PAR UN.
        // Tout ce qui n'est pas ici est ignoré → bloque le mass assignment.
        // Absents volontairement : id / created_at / updated_at (gérés par Prisma),
        //                          is_active (default true), relations (location/pricing).

        // — Champs OBLIGATOIRES —
        title:             data.title,
        country:           data.country,
        country_preposition: data.country_preposition,
        slug:              data.slug,
        short_description: shortDescription,
        type:              data.type, // défaut en base, mais validé en amont

        // — Champs OPTIONNELS —
        description:       data.description,
        volunteer_role:    data.volunteer_role,
        programme:         data.programme,
        included:          data.included,
        not_include:       data.not_include,
        admin_info:        data.admin_info,
        ministry_url:      data.ministry_url,
        health_info:       data.health_info,
        helloasso_url:     data.helloasso_url,
        photo_hero_url:    data.photo_hero_url,
        photo_hero_alt:    data.photo_hero_alt,
        photo_section_url: data.photo_section_url,
        photo_section_alt: data.photo_section_alt,
        how_to_go:         data.how_to_go,
        age_min:           data.age_min,
        age_max:           data.age_max,
        duration_label:    data.duration_label,
        role_france:       data.role_france,
        role_etranger:     data.role_etranger,
        competences:       data.competences,
        candidater_url:    data.candidater_url,
        info_service_civique_url: data.info_service_civique_url,

        // — Version anglaise (facultative) —
        ...withEnglishSummary(englishFields(data, MISSION_EN_FIELDS)),
      },
    })

    return mission

  } catch (error) {
    // P2002 = violation de contrainte @unique (ici : slug déjà pris)
    if (error.code === "P2002") {
      const err = new Error("Cette adresse de page est déjà utilisée par une autre mission. Choisissez-en une autre.")
      err.status = 409
      err.code = "SLUG_TAKEN" // 👈 clé stable pour le front
      throw err
    }
    throw error // toute autre erreur → errorHandler global
  }
}

// ── UPDATE ───────────────────────────────────────────────────────────────────
// Met à jour une mission existante (modification PARTIELLE - PATCH)
// Paramètres : id (number), data (objet — uniquement les champs à modifier, déjà validés)
// Retourne   : la mission mise à jour
// Throw      : 404 si l'id n'existe pas · 409 si le nouveau slug est déjà pris
export const update = async (id, data) => {
  if (data.description !== undefined) {
    const { shortDescription } = deriveShortDescription(data.description)
    data = { ...data, short_description: shortDescription }
  }
  data = withEnglishSummary(data)
  try {
    const mission = await prisma.mission.update({
      where: { id },   // on cible par l'id (stable), pas le slug
      data,            // objet déjà filtré par le controller (whitelist + champs fournis only)
    })
    return mission

  } catch (error) {
    // P2025 = "record to update not found" → l'id n'existe pas
    if (error.code === "P2025") {
      const err = new Error("Mission introuvable")
      err.status = 404
      err.code = "MISSION_NOT_FOUND"
      throw err
    }
    // P2002 = violation @unique → le nouveau slug est déjà pris par une autre mission
    if (error.code === "P2002") {
      const err = new Error("Cette adresse de page est déjà utilisée par une autre mission. Choisissez-en une autre.")
      err.status = 409
      err.code = "SLUG_TAKEN"
      throw err
    }
    throw error
  }
}

// ── SOFT DELETE ──────────────────────────────────────────────────────────────
// "Supprime" une mission en la DÉSACTIVANT (is_active = false).
// La ligne reste en base (réversible + traçabilité), mais disparaît du public
// car findAll filtre déjà sur is_active = true.
// Paramètre : id (number)
// Retourne  : la mission désactivée
// Throw     : 404 si l'id n'existe pas
export const softDelete = async (id) => {
  try {
    const mission = await prisma.mission.update({
      where: { id },
      data: { is_active: false },   // le cœur du soft delete : on bascule le flag
    })
    return mission

  } catch (error) {
    // P2025 = "record to update not found" → l'id n'existe pas
    if (error.code === "P2025") {
      const err = new Error("Mission introuvable")
      err.status = 404
      err.code = "MISSION_NOT_FOUND"
      throw err
    }
    throw error
  }
}

// ── HARD DELETE ───────────────────────────────────────────────────────────────
// Supprime DÉFINITIVEMENT une mission et ses données dépendantes.
// Contrairement au soft delete, IRRÉVERSIBLE.
// Paramètre : id (number)
// Retourne  : la mission supprimée
// Throw     : 404 si l'id n'existe pas
export const hardDelete = async (id) => {
  try {
    return await prisma.$transaction(async (tx) => {

      // 1. Détache les témoignages — contenu conservé, lien cassé (mission_id nullable)
      await tx.testimonial.updateMany({
        where: { mission_id: id },
        data: { mission_id: null },
      })

      // 2. Supprime les tarifs — appartiennent exclusivement à cette mission
      await tx.missionPricing.deleteMany({
        where: { mission_id: id },
      })

      // 3. Supprime les médias orphelins (galerie + hero)
      // Pas de vraie FK Prisma sur Media → nettoyage manuel obligatoire
      await tx.media.deleteMany({
        where: { entity_type: 'mission', entity_id: id },
      })

      // 4. Supprime la mission elle-même
      // → la liaison _LocationToMission est retirée automatiquement (cascade DB)
      // → les Location partagés avec d'autres missions restent intacts
      const mission = await tx.mission.delete({
        where: { id },
      })

      return mission
    })

  } catch (error) {
    if (error.code === "P2025") {
      const err = new Error("Mission introuvable")
      err.status = 404
      err.code = "MISSION_NOT_FOUND"
      throw err
    }
    throw error
  }
}

// ── FIND SERVICE CIVIQUE GALLERY ────────────────────────────────────────────
// Combine les galeries de toutes les missions Service Civique actives (tous
// pays confondus) — photos "forcées" + complétées par les plus récentes,
// plafonné à 10. Les ancres (non éditables) sont exclues.
export const findServiceCiviqueGallery = async (limit = 10) => {
  const missions = await prisma.mission.findMany({
    where: {
      type: 'service_civique',
      is_active: true,
      NOT: { slug: { startsWith: 'ancre-' } },
    },
    select: { id: true },
  })

  const missionIds = missions.map(m => m.id)
  if (missionIds.length === 0) return []

  const allMedia = await prisma.media.findMany({
    where: { entity_type: 'mission', entity_id: { in: missionIds }, file_type: 'image' },
    orderBy: { created_at: 'desc' },
  })

  const forced = allMedia.filter(m => m.force_display)
  const recent = allMedia.filter(m => !m.force_display)
  const remainingSlots = Math.max(0, limit - forced.length)

  return [...forced, ...recent.slice(0, remainingSlots)]
}