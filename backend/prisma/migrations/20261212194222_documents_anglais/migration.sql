-- Documents en anglais (tâche 135, suite) : PDF anglais facultatif à côté du document français,
-- et langue d'origine d'un rapport de volontaire (jamais traduit). Colonnes facultatives ou avec valeur par défaut.

-- Fiche PDF d'une carte Éducation : version anglaise facultative
ALTER TABLE "EducationItem" ADD COLUMN "external_url_en" TEXT;

-- Document (ou lien) d'une publication : version anglaise facultative
ALTER TABLE "MediaPost" ADD COLUMN "external_url_en" TEXT;

-- Bouton d'une section Éducation (document importé) : version anglaise facultative
ALTER TABLE "Media" ADD COLUMN "file_url_en" TEXT;

-- Rapport de volontaire : langue dans laquelle il a été écrit, 'fr' par défaut
ALTER TABLE "MissionReport" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'fr';
