-- Tâche 135 : version anglaise des contenus enregistrés dans le dashboard.
-- Colonnes facultatives, sans valeur par défaut (vide = repli sur le français) ; aucune donnée existante modifiée.
-- Retour arrière : ALTER TABLE … DROP COLUMN … pour chacune des colonnes ci-dessous.

-- ── Missions ─────────────────────────────────────────────
ALTER TABLE "Mission"
  ADD COLUMN "title_en" TEXT,
  ADD COLUMN "short_description_en" TEXT,
  ADD COLUMN "description_en" TEXT,
  ADD COLUMN "volunteer_role_en" TEXT,
  ADD COLUMN "programme_en" TEXT,
  ADD COLUMN "included_en" TEXT,
  ADD COLUMN "not_include_en" TEXT,
  ADD COLUMN "how_to_go_en" TEXT,
  ADD COLUMN "admin_info_en" TEXT,
  ADD COLUMN "health_info_en" TEXT,
  ADD COLUMN "role_france_en" TEXT,
  ADD COLUMN "role_etranger_en" TEXT,
  ADD COLUMN "competences_en" TEXT,
  ADD COLUMN "duration_label_en" TEXT,
  ADD COLUMN "photo_hero_alt_en" TEXT,
  ADD COLUMN "photo_section_alt_en" TEXT;

ALTER TABLE "MissionPricing" ADD COLUMN "duration_label_en" TEXT;

-- ── Lieux ────────────────────────────────────────────────
ALTER TABLE "Location"
  ADD COLUMN "description_en" TEXT,
  ADD COLUMN "mission_ss_en" TEXT,
  ADD COLUMN "image_alt_en" TEXT;

-- ── Actions terrain, articles ────────────────────────────
ALTER TABLE "FieldAction"
  ADD COLUMN "title_en" TEXT,
  ADD COLUMN "description_en" TEXT,
  ADD COLUMN "content_en" TEXT;

ALTER TABLE "MediaPost"
  ADD COLUMN "title_en" TEXT,
  ADD COLUMN "content_en" TEXT;

-- ── Éducation ────────────────────────────────────────────
ALTER TABLE "EducationSection"
  ADD COLUMN "eyebrow_en" TEXT,
  ADD COLUMN "title_en" TEXT,
  ADD COLUMN "content_en" TEXT,
  ADD COLUMN "price_eur_en" TEXT,
  ADD COLUMN "price_chf_en" TEXT,
  ADD COLUMN "price_detail_en" TEXT;

ALTER TABLE "EducationItem"
  ADD COLUMN "type_en" TEXT,
  ADD COLUMN "title_en" TEXT,
  ADD COLUMN "description_en" TEXT,
  ADD COLUMN "content_en" TEXT;

-- ── Équipe ───────────────────────────────────────────────
ALTER TABLE "TeamMember"
  ADD COLUMN "role_en" TEXT,
  ADD COLUMN "description_en" TEXT;

-- ── Fichiers : légende anglaise, langue d'un document ────
-- lang : 'fr' pour tout fichier existant ; 'en' seulement pour un document anglais (PDF).
ALTER TABLE "Media"
  ADD COLUMN "label_en" TEXT,
  ADD COLUMN "lang" TEXT NOT NULL DEFAULT 'fr';

-- ── Rapports d'activité : PDF anglais facultatif ─────────
ALTER TABLE "ActivityReport" ADD COLUMN "url_en" TEXT;

-- ── Témoignages : langue d'origine (jamais traduits) ─────
ALTER TABLE "Testimonial" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'fr';
