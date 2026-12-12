// ════════════════════════════════════════════════════════════════
// MissionFormPage.jsx
// Page de création et d'édition d'une mission — dashboard admin
// Détecte le mode via useParams : id présent = édition, absent = création
// ════════════════════════════════════════════════════════════════

// ── React
import { useState, useEffect } from 'react'

// ── Router
import { useParams, useNavigate } from 'react-router-dom'

// ── API
import {
  fetchAdminMissionById,
  createMission,
  updateMission,
  updateMissionPricing,
  updateMissionMedia,
  fetchCountryNames,
} from '../../services/api'

// ── Composants 
import AdminFileUpload from '../../components/admin/AdminFileUpload'
import useAdminForm from '../../hooks/useAdminForm'
import { FormErrorBanner, FormSection, Field, TextareaField, FormActionBar, ShortDescriptionPreview } from '../../components/admin/FormElements'
import AnchorNav from '../../components/navigation/AnchorNav'
import MissionProgrammeFields from '../../components/admin/MissionProgrammeFields'
import MissionPricingFields from '../../components/admin/MissionPricingFields'
import MissionHowToGoFields from '../../components/admin/MissionHowToGoFields'
import MissionProgrammeEnglishFields from '../../components/admin/MissionProgrammeEnglishFields'
import EnglishVersionSection from '../../components/admin/EnglishVersionSection'

// ── Composants utils
import { isValidSlug } from '../../utils/validation'
import { previewShortDescription } from '../../utils/shortDescription'
import { EMPTY_FORM, FORM_SECTIONS, buildHowToGo, missionToFormData } from '../../utils/missionForm'

// Champs texte du bloc « Version anglaise » (source = champ français proposé à la traduction automatique)
const ENGLISH_FIELDS = [
  { name: 'title_en',             source: 'title',             label: 'Titre (anglais)' },
  { name: 'description_en',       source: 'description',       label: 'Description (anglais)', multiline: true, rows: 6,
    hint: 'Gardez le repère --- au même endroit que dans le texte français : il délimite le résumé.' },
  { name: 'volunteer_role_en',    source: 'volunteer_role',    label: 'Rôle du volontaire (anglais)', multiline: true, rows: 8,
    hint: 'Un rôle par ligne, dans le même ordre que le texte français.' },
  { name: 'included_en',          source: 'included',          label: 'Ce qui est inclus (anglais)', multiline: true, rows: 5, hint: 'Un élément par ligne.' },
  { name: 'not_include_en',       source: 'not_include',       label: "Ce qui n'est pas inclus (anglais)", multiline: true, rows: 5, hint: 'Un élément par ligne.' },
  { name: 'how_to_go_villes_en',  source: 'how_to_go_villes',  label: 'Comment partir, étape 1 : vols à comparer (anglais)',
    hint: 'Les étapes suivantes sont déjà traduites.' },
  { name: 'health_info_en',       source: 'health_info',       label: 'Infos santé (anglais)', multiline: true, rows: 5, hint: 'Un élément par ligne.' },
  { name: 'admin_info_en',        source: 'admin_info',        label: 'Infos administratives (anglais)', multiline: true, rows: 5, hint: 'Un élément par ligne.' },
  { name: 'photo_hero_alt_en',    source: 'photo_hero_alt',    label: 'Texte alternatif de la photo principale (anglais)',
    hint: 'Décrit la photo pour les personnes qui ne la voient pas.' },
  { name: 'photo_section_alt_en', source: 'photo_section_alt', label: 'Texte alternatif de la photo « La mission » (anglais)' },
]


// ════════════════════════════════════════════════════════════════
// COMPOSANT PRINCIPAL
// ════════════════════════════════════════════════════════════════

function MissionFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const { formData, setFormData, fieldErrors, setFieldErrors, setField, handleChange, error, setError, showFormError, failValidation } = useAdminForm(EMPTY_FORM)
  const [loading, setLoading]       = useState(isEditing)
  const [submitting, setSubmitting] = useState(false)
  const [countryNames, setCountryNames] = useState([])

  // ── Chargement en mode édition ──
  useEffect(() => {
    if (!isEditing) return

    const load = async () => {
      try {
        const mission = await fetchAdminMissionById(id)
        setFormData(missionToFormData(mission))
      } catch (err) {
        console.error('Erreur chargement :', err)
        setError("Impossible de charger la mission. Rechargez la page ou réessayez plus tard.")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id, isEditing, setFormData, setError])

  useEffect(() => {
    fetchCountryNames().then(setCountryNames).catch(console.error)
  }, [])

  // ── Validation — champs obligatoires du bloc 1 ──
  const validate = () => {
    const newErrors = {}
    if (!formData.title.trim())             newErrors.title             = "Le titre est obligatoire."
    if (!formData.country.trim())           newErrors.country           = "Le pays est obligatoire."
    if (!formData.slug.trim())              newErrors.slug              = "L'adresse de la page est obligatoire."
    else if (!isValidSlug(formData.slug))
                                            newErrors.slug              = "Utilisez uniquement des minuscules sans accents, des chiffres et des tirets. Ex. : volontariat-kenya"
    if (!formData.description.trim())       newErrors.description       = "La description est obligatoire."
    if (formData.mission_photos.length < 2) newErrors.mission_photos = "2 photos sont obligatoires."
    return newErrors
  }

  // ── Soumission ──
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    // Validation des champs obligatoires — arrête tout si erreurs
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      failValidation(validationErrors)
      return
    }

    setSubmitting(true)

    try {
      // photo : hero et section "la mission"
      const [heroPhoto, sectionPhoto] = formData.mission_photos

      // Programme anglais : lignes entièrement vides retirées
      const programmeEn = formData.programme_en.filter(line => (line.label || '').trim() || (line.content || '').trim())

      const payload = {
        ...formData,
        photo_hero_url:    heroPhoto ? heroPhoto.file_url : '',
        photo_hero_alt:    heroPhoto ? heroPhoto.label : '',
        photo_section_url: sectionPhoto ? sectionPhoto.file_url : '',
        photo_section_alt: sectionPhoto ? sectionPhoto.label : '',
        programme: JSON.stringify(formData.programme),
        // Liste complète des 7 étapes : étape 1 = saisie libre, étapes 2-7 = texte fixe
        how_to_go: buildHowToGo(formData.how_to_go_villes),
        // Version anglaise : même structure que le français ; vide = repli sur le français
        photo_hero_alt_en:    heroPhoto ? formData.photo_hero_alt_en : '',
        photo_section_alt_en: sectionPhoto ? formData.photo_section_alt_en : '',
        short_description_en: previewShortDescription(formData.description_en),
        programme_en: programmeEn.length > 0 ? JSON.stringify(programmeEn) : '',
        how_to_go_en: formData.how_to_go_villes_en.trim() ? buildHowToGo(formData.how_to_go_villes_en, 'en') : '',
      }
      // Champs gérés séparément — on les retire du payload mission
      delete payload.pricing
      delete payload.mission_photos
      delete payload.guide_pdf
      delete payload.how_to_go_villes
      delete payload.how_to_go_villes_en
      delete payload.guide_pdf_en

      let missionId

      if (isEditing) {
        await updateMission(Number(id), payload)
        missionId = Number(id)
      } else {
        const created = await createMission(payload)
        missionId = created.id
      }

      // Sauvegarde des tarifs
      if (formData.pricing.length > 0) {
        await updateMissionPricing(missionId, formData.pricing)
      }

      // Sauvegarde des PDF uniquement — la galerie n'est plus gérée ici.
      // Guide français (lang 'fr') et guide anglais facultatif (lang 'en') : sans guide anglais,
      // le site anglais propose le guide français.
      const toPdf = (file, lang) => (file
        ? { file_url: file.file_url, label: file.label || 'Guide du volontaire', label_en: 'Volunteer guide', lang }
        : null)
      // Guide anglais seulement à côté d'un guide français (le français est la référence)
      const guideFr = formData.guide_pdf[0]
      await updateMissionMedia(missionId, undefined, toPdf(guideFr, 'fr'), toPdf(guideFr && formData.guide_pdf_en[0], 'en'))

      navigate('/admin/missions')
    } catch (err) {
      showFormError(err.message)
      // Adresse de page déjà prise : le message reste en haut, et le champ
      // concerné est encadré en rouge (sans texte dessous) pour le repérer
      if (err.code === 'SLUG_TAKEN') {
        setFieldErrors(prev => ({ ...prev, slug: true }))
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <p className="text-dash-legend text-sm italic p-8">Chargement de la mission...</p>
  )

  // ════════════════════════════════════════════════════════════════
  // RENDU
  // ════════════════════════════════════════════════════════════════

  return (
    <div className="max-w-4xl mx-auto py-16">

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <button
            onClick={() => navigate('/admin/missions')}
            className="text-sm text-dash-legend hover:text-dash-action mb-6 flex items-center gap-1"
          >
            ← Retour aux missions
          </button>
          <h1 className="font-heading font-bold text-2xl text-dash-title">
            {isEditing ? 'Modifier la mission' : 'Créer une mission'}
          </h1>
        </div>
        {isEditing && (
          <label className="flex items-center gap-2 text-sm text-dash-legend cursor-pointer">
            <input
              type="checkbox"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="w-4 h-4 accent-dash-success"
            />
            Mission active
          </label>
        )}
      </div>

      <FormErrorBanner message={error} />

      <AnchorNav sections={FORM_SECTIONS} variant="dashboard" />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">

        <datalist id="country-list">
          {countryNames.map(name => <option key={name} value={name} />)}
        </datalist>

        {/* ── BLOC 1 : Informations essentielles ── */}
        <FormSection
          id="informations"
          title="Informations essentielles"
          description="Ces informations sont affichées sur la carte de la mission et en haut de sa page détaillée."
        >
          {/* Ligne 1 — Titre et pays */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="Titre" name="title" value={formData.title} onChange={handleChange} required
              error={fieldErrors.title}
            />
            <Field
              label="Pays" name="country" value={formData.country} onChange={handleChange} required
              pattern="[a-zA-ZÀ-ÿ\s\-&]+" title="Lettres, espaces, tirets et & uniquement"
              list="country-list" autoComplete="off"
              error={fieldErrors.country}
            />
          </div>

          {/* Ligne 3 — Slug, pleine largeur */}
          <Field
            label="Adresse de la page"
            name="slug" value={formData.slug}
            onChange={handleChange}
            required
            error={fieldErrors.slug}
            hint="Fin de l'adresse de la page sur le site. Mots courts en minuscules, sans accents, séparés par des tirets. Ex. : volontariat-kenya-biodiversite"
            pattern="[a-z0-9\-]+"
            title="Minuscules, chiffres et tirets uniquement, sans espaces ni accents"
          />

        </FormSection>

        {/* ── BLOC 2 : Photos ── */}
        <FormSection
          id="photos"
          title={<>Photos <span className="text-red-500">*</span></>}
          description="2 photos obligatoires. La première est affichée en haut de la page, la seconde illustre la section « La mission ». Utilisez les flèches pour modifier leur ordre."
        >
          <AdminFileUpload
            value={formData.mission_photos}
            onChange={(mission_photos) => setField('mission_photos', mission_photos)}
            error={fieldErrors.mission_photos}
            accept="image/*"
            maxFiles={2}
            imageType="hero"
            showLabel={true}
            helperText="Formats : JPG, JPEG, PNG, WEBP, AVIF, SVG. La légende décrit l'image pour l'accessibilité."
          />
          {fieldErrors.mission_photos && <span className="text-xs text-red-500">{fieldErrors.mission_photos}</span>}
        </FormSection>

        {/* ── BLOC 3 : Contenu ── */}
        <FormSection
          id="presentation"
          title="Présentation de la mission"
        >
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-dash-text">
              Description <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-dash-legend -mt-0.5">
              Astuce : insérez <code className="bg-gray-100 px-1 rounded">---</code> à l'endroit où le résumé doit s'arrêter. Sans repère, il s'arrête à la fin de la dernière phrase complète.
            </p>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={6}
              className={`border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 resize-y ${
                fieldErrors.description ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-dash-action/30'
              }`}
            />
            <ShortDescriptionPreview text={formData.description} label="Aperçu du résumé (carte et haut de la page)" />
          </div>
          <TextareaField
            label="Rôle du volontaire" name="volunteer_role"
            value={formData.volunteer_role} onChange={handleChange}
            rows={10} hint="Un rôle par ligne. Chaque ligne sera affichée sous forme de puce."
          />
        </FormSection>

        {/* ── BLOC 4 : Programme ── */}
        <FormSection
          id="programme"
          title="Programme de volontariat"
          description="Colonne gauche : horaire ou jour. Colonne droite : activité."
        >
          <MissionProgrammeFields value={formData.programme} onChange={programme => setField('programme', programme)} />
        </FormSection>

        {/* ── BLOC 5 : Tarifs & durées ── */}
        <FormSection
          id="tarifs"
          title="Durées et tarifs"
          description="Pour chaque ligne : la durée, sa traduction anglaise (facultative), puis le prix en €."
        >
          <MissionPricingFields value={formData.pricing} onChange={pricing => setField('pricing', pricing)} />
        </FormSection>

        {/* ── BLOC 6 : Logistique ── */}
        <FormSection
          id="logistique"
          title="Inclus / non inclus"
          description="Un élément par ligne. Chaque ligne sera affichée sous forme de puce."
        >
          <TextareaField
            label="Ce qui est inclus" name="included"
            value={formData.included} onChange={handleChange}
            rows={6}
          />
          <TextareaField
            label="Ce qui n'est pas inclus" name="not_include"
            value={formData.not_include} onChange={handleChange}
            rows={6}
          />
          <Field
            label="Lien HelloAsso" name="helloasso_url"
            value={formData.helloasso_url} onChange={handleChange}
            hint="Lien utilisé par le bouton « S’inscrire »."
          />
        </FormSection>

        {/* ── BLOC 7 : Comment partir ── */}
        <FormSection
          id="comment-partir"
          title="Comment partir ?"
          description="Seule la première étape est à renseigner. Les suivantes sont identiques pour toutes les missions."
        >
          <MissionHowToGoFields value={formData.how_to_go_villes} onChange={handleChange} />
        </FormSection>

        {/* ── BLOC 8 : Infos pratiques ── */}
        <FormSection
          id="infos-pratiques"
          title="Préparer votre départ"
          description="Informations utiles pour préparer le départ : santé, formalités et documents."
        >
          <TextareaField
            label='Infos santé' name="health_info"
            value={formData.health_info} onChange={handleChange}
            rows={6} hint='Vaccins, traitements, condition physique ou autres précautions de santé. Un élément par ligne.'
          />
          <TextareaField
            label='Infos administratives' name="admin_info"
            value={formData.admin_info} onChange={handleChange}
            rows={6} hint='Passeport, visa et autres formalités nécessaires au voyage. Un élément par ligne.'
          />
          <Field
            label="Lien des recommandations officielles" name="ministry_url"
            value={formData.ministry_url} onChange={handleChange}
            hint="Lien vers les conseils aux voyageurs du ministère pour le pays concerné."
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-dash-text">Guide du volontaire (PDF)</label>
            <AdminFileUpload
              value={formData.guide_pdf}
              onChange={(guide_pdf) => setField('guide_pdf', guide_pdf)}
              accept="application/pdf"
              maxFiles={1}
              showLabel={false}
            />
          </div>
          {formData.guide_pdf.length > 0 && (
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-dash-text">Version anglaise du guide (facultatif)</label>
            <p className="text-xs text-dash-legend -mt-0.5">Proposée aux visiteurs du site en anglais. Sans elle, le site anglais propose le guide en français.</p>
            <AdminFileUpload
              value={formData.guide_pdf_en}
              onChange={(guide_pdf_en) => setField('guide_pdf_en', guide_pdf_en)}
              accept="application/pdf"
              maxFiles={1}
              showLabel={false}
            />
          </div>
          )}
        </FormSection>

        {/* ── BLOC 9 : Version anglaise (tâche 135) ── */}
        <EnglishVersionSection
          fields={ENGLISH_FIELDS}
          values={{
            ...formData,
            photo_hero_alt:    formData.mission_photos[0]?.label ?? '',
            photo_section_alt: formData.mission_photos[1]?.label ?? '',
          }}
          onChange={handleChange}
        >
          <MissionProgrammeEnglishFields
            source={formData.programme}
            value={formData.programme_en}
            onChange={programme_en => setField('programme_en', programme_en)}
          />
          <p className="text-xs text-dash-legend">Les durées en anglais se saisissent dans le bloc « Durées et tarifs ».</p>
        </EnglishVersionSection>

        {/* ── Actions — barre collante en bas de l'écran ── */}
        <FormActionBar
          onCancel={() => navigate('/admin/missions')}
          submitting={submitting}
          submitLabel={isEditing ? 'Enregistrer les modifications' : 'Créer la mission'}
        />

      </form>
    </div>
  )
}

export default MissionFormPage