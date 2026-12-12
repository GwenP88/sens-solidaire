// ════════════════════════════════════════════════════════════════
// pages/admin/EducationItemFormPage.jsx
// Création / modification d'une carte de la page Éducation (ateliers…) (tâche 172A)
// ════════════════════════════════════════════════════════════════

import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  fetchAdminEducationItemById, fetchAdminEducationItems, fetchAdminEducationSections,
  createEducationItem, updateEducationItem,
} from '../../services/api'
import AdminFileUpload from '../../components/admin/AdminFileUpload'
import useAdminForm from '../../hooks/useAdminForm'
import { FormErrorBanner, FormSection, Field, FormActionBar } from '../../components/admin/FormElements'
import EnglishVersionSection from '../../components/admin/EnglishVersionSection'
import { FILTERS_EDUCATION_PUBLIC } from '../../utils/filters'
import { CARD_PREVIEW_LENGTH } from '../../utils/education'

// Publics proposés (sans l'option « Tous » des filtres du site)
const PUBLIC_OPTIONS = FILTERS_EDUCATION_PUBLIC.filter(f => f.value)

const EMPTY_FORM = {
  title: '',
  type: 'Atelier',
  section_id: '',
  public: [],       // ['primaire', 'adultes'…]
  content: '',      // texte unique : début coupé sur la carte, texte entier dans la fenêtre ouverte au clic
  photo: [],        // [{ file_url, label }] — 0 ou 1 photo
  pdf: [],          // [{ file_url, label }] — 0 ou 1 fichier
  pdf_en: [],       // fiche anglaise facultative (tâche 135), indépendante du statut « Complète »
  // Version anglaise (tâche 135) : le résumé anglais de la carte est déduit du texte anglais, comme en français
  title_en: '',
  type_en: '',
  content_en: '',
}

// Champs du bloc « Version anglaise »
const ENGLISH_FIELDS = [
  { name: 'title_en', source: 'title', label: 'Titre (anglais)' },
  { name: 'type_en', source: 'type', label: 'Catégorie (anglais)', hint: 'ex. : Workshop' },
  { name: 'content_en', source: 'content', label: 'Description (anglais)', multiline: true, rows: 10 },
]

const BACK = '/admin/education'

function EducationItemFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const { formData, setFormData, fieldErrors, setField, handleChange, error, setError, showFormError, failValidation } = useAdminForm(EMPTY_FORM)
  const [sections, setSections] = useState([])
  const [typeSuggestions, setTypeSuggestions] = useState([])
  const [loading, setLoading] = useState(isEditing)
  const [submitting, setSubmitting] = useState(false)

  // Sections (liste déroulante) + catégories déjà utilisées (suggestions)
  useEffect(() => {
    fetchAdminEducationSections().then(setSections).catch(console.error)
    fetchAdminEducationItems()
      .then(items => setTypeSuggestions([...new Set(items.map(i => i.type).filter(Boolean))]))
      .catch(console.error)
  }, [])

  useEffect(() => {
    if (!isEditing) return

    const load = async () => {
      try {
        const item = await fetchAdminEducationItemById(id)
        setFormData({
          title: item.title || '',
          type: item.type || '',
          section_id: item.section_id ? String(item.section_id) : '',
          public: (item.public || '').split(',').map(p => p.trim()).filter(Boolean),
          // Cartes créées avant le texte unique : pas de texte complet → on repart du résumé
          content: item.content || item.description || '',
          photo: item.image_url ? [{ file_url: item.image_url, label: '' }] : [],
          pdf: item.external_url ? [{ file_url: item.external_url, label: '' }] : [],
          pdf_en: item.external_url_en ? [{ file_url: item.external_url_en, label: '' }] : [],
          title_en: item.title_en || '',
          type_en: item.type_en || '',
          content_en: item.content_en || item.description_en || '',
        })
      } catch (err) {
        console.error('Erreur chargement :', err)
        setError("Impossible de charger cette carte. Rechargez la page ou réessayez plus tard.")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id, isEditing, setFormData, setError])

  const togglePublic = (code) => setField(
    'public',
    formData.public.includes(code) ? formData.public.filter(p => p !== code) : [...formData.public, code]
  )

  const validate = () => {
    const errors = {}
    if (!formData.title.trim())       errors.title = "Le titre est obligatoire."
    if (!formData.type.trim())        errors.type = "La catégorie est obligatoire (ex. : Atelier)."
    if (formData.public.length === 0) errors.public = "Cochez au moins un public."
    if (!formData.content.trim())     errors.content = "La description est obligatoire."
    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      failValidation(validationErrors)
      return
    }

    setSubmitting(true)

    try {
      const payload = {
        title: formData.title,
        type: formData.type,
        section_id: formData.section_id ? Number(formData.section_id) : null,
        public: formData.public,
        content: formData.content, // le résumé de la carte est déduit par le serveur
        image_url: formData.photo[0]?.file_url || '',
        external_url: formData.pdf[0]?.file_url || '',
        // Fiche anglaise seulement à côté d'une fiche française (le français est la référence)
        external_url_en: (formData.pdf.length > 0 && formData.pdf_en[0]?.file_url) || '',
        title_en: formData.title_en,
        type_en: formData.type_en,
        content_en: formData.content_en,
      }

      if (isEditing) await updateEducationItem(Number(id), payload)
      else await createEducationItem(payload)

      navigate(BACK)
    } catch (err) {
      showFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <p className="text-dash-legend text-sm italic p-8">Chargement...</p>

  return (
    <div className="max-w-4xl mx-auto pt-10 pb-24">

      <button
        onClick={() => navigate(BACK)}
        className="text-sm text-dash-legend hover:text-dash-action mb-1 flex items-center gap-1"
      >
        ← Retour à Éducation & sensibilisation
      </button>
      <h1 className="font-heading font-bold text-2xl text-dash-title mb-8">
        {isEditing ? 'Modifier une carte' : 'Créer une carte'}
      </h1>

      <FormErrorBanner message={error} />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">

        <datalist id="education-types">
          {typeSuggestions.map(type => <option key={type} value={type} />)}
        </datalist>

        {/* ── Présentation ── */}
        <FormSection title="Présentation de la carte">
          <Field
            label="Titre" name="title" value={formData.title} onChange={handleChange}
            required error={fieldErrors.title} hint="ex. : À la découverte des forêts primaires"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="Catégorie" name="type" value={formData.type} onChange={handleChange}
              required error={fieldErrors.type} list="education-types"
              hint="petit titre de la carte, ex. : Atelier"
            />
            <div className="flex flex-col gap-1">
              <label htmlFor="section_id" className="text-sm font-medium text-dash-text">Section où l'afficher</label>
              <select
                id="section_id"
                name="section_id"
                value={formData.section_id}
                onChange={handleChange}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-dash-action/30"
              >
                <option value="">— Aucune (carte non affichée) —</option>
                {sections.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>
          </div>

          {/* Public : cases à cocher */}
          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-medium text-dash-text mb-1">
              Public <span className="text-red-500">*</span>
            </legend>
            <div className="flex flex-wrap gap-6">
              {PUBLIC_OPTIONS.map(opt => (
                <label key={opt.value} className="flex items-center gap-2 text-sm text-dash-text cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.public.includes(opt.value)}
                    onChange={() => togglePublic(opt.value)}
                    className="w-4 h-4 accent-dash-action"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
            {fieldErrors.public && <span className="text-xs text-red-500">{fieldErrors.public}</span>}
          </fieldset>

          {/* Texte unique : la carte en montre le début, coupé automatiquement (plus de repère --- ni d'aperçu) */}
          <div className="flex flex-col gap-1">
            <label htmlFor="content" className="text-sm font-medium text-dash-text">
              Description <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-dash-legend -mt-0.5">
              Les {CARD_PREVIEW_LENGTH} premiers caractères s'affichent sur la carte. Le texte entier s'ouvre quand le visiteur clique sur la carte.
            </p>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              rows={10}
              className={`border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 resize-y ${
                fieldErrors.content ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-dash-action/30'
              }`}
            />
            {fieldErrors.content && <span className="text-xs text-red-500">{fieldErrors.content}</span>}
          </div>
        </FormSection>

        {/* ── Photo ── */}
        <FormSection title="Photo (facultatif)" description="Affichée en haut de la carte.">
          <AdminFileUpload
            value={formData.photo}
            onChange={(files) => setField('photo', files)}
            accept="image/*"
            maxFiles={1}
            imageType="card"
            showLabel={false}
          />
        </FormSection>

        {/* ── Fiche PDF ── */}
        <FormSection
          title="Fiche PDF (facultatif)"
          description="Un bouton « Télécharger la fiche (PDF) » s'affiche sur la carte et dans la fenêtre du texte complet."
        >
          <AdminFileUpload
            value={formData.pdf}
            onChange={(files) => setField('pdf', files)}
            accept="application/pdf"
            maxFiles={1}
            showLabel={false}
          />
          {formData.pdf.length > 0 && (
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-dash-text">Fiche en anglais (facultatif)</p>
            <p className="text-xs text-dash-legend">
              La même fiche, en anglais. Sans elle, le site anglais propose la fiche française avec la mention « PDF in French ».
            </p>
            <AdminFileUpload
              value={formData.pdf_en}
              onChange={(files) => setField('pdf_en', files)}
              accept="application/pdf"
              maxFiles={1}
              showLabel={false}
            />
          </div>
          )}
        </FormSection>

        <EnglishVersionSection fields={ENGLISH_FIELDS} values={formData} onChange={handleChange} />

        <FormActionBar
          onCancel={() => navigate(BACK)}
          submitting={submitting}
          submitLabel={isEditing ? 'Enregistrer les modifications' : 'Ajouter la carte'}
        />

      </form>
    </div>
  )
}

export default EducationItemFormPage
