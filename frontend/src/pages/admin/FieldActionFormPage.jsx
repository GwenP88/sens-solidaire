// ════════════════════════════════════════════════════════════════
// pages/admin/FieldActionFormPage.jsx
// Création / édition d'une action terrain
// ════════════════════════════════════════════════════════════════

import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  fetchAdminFieldActionById, createFieldAction, updateFieldAction, updateFieldActionMedia,
  fetchCountryNames,
} from '../../services/api'
import AdminFileUpload from '../../components/admin/AdminFileUpload'
import useAdminForm from '../../hooks/useAdminForm'
import { FormErrorBanner, FormSection, Field, FormActionBar } from '../../components/admin/FormElements'
import RattachementField from '../../components/admin/RattachementField'
import EnglishVersionSection from '../../components/admin/EnglishVersionSection'
import { ODDS } from '../../utils/odds'

// Même mapping que côté public/backend — juste pour l'aperçu en direct.
// Le calcul qui fait foi (celui vraiment enregistré) se fait côté backend.
const ODD_TO_CATEGORY_PREVIEW = {
  14: 'Biodiversité', 15: 'Biodiversité',
  1: 'Solidarité', 10: 'Solidarité',
  2: 'Alimentation',
  3: 'Santé',
  4: 'Éducation',
  5: 'Egalité',
  8: 'Développement', 9: 'Développement', 11: 'Développement',
  16: 'Coopération', 17: 'Coopération',
  6: 'Environnement', 7: 'Environnement', 12: 'Environnement', 13: 'Environnement',
}

// ── Découpage description/contenu — marqueur "---" ──────────────────────
// Différence avec Mission : ici on SCINDE vraiment le texte (rien avant
// le marqueur ne se retrouve dupliqué dans le contenu), plutôt que de
// dériver un simple résumé qui chevauche le texte intégral.
const CUT_MARKER = '---'
const H2_MAX_LENGTH = 150

const truncateAtSentence = (text, maxLength) => {
  if (text.length <= maxLength) return text
  const truncated = text.slice(0, maxLength)
  const lastEnd = Math.max(
    truncated.lastIndexOf('. '), truncated.lastIndexOf('! '), truncated.lastIndexOf('? ')
  )
  if (lastEnd > 0) return truncated.slice(0, lastEnd + 1).trim()
  const lastSpace = truncated.lastIndexOf(' ')
  return (lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated).trim() + '…'
}

const splitDescriptionContent = (fullText, maxLength = H2_MAX_LENGTH) => {
  const markerIndex = fullText.indexOf(CUT_MARKER)

  if (markerIndex !== -1) {
    const before = fullText.slice(0, markerIndex).trim()
    const after = fullText.slice(markerIndex + CUT_MARKER.length).trim()
    const description = before.length <= maxLength ? before : truncateAtSentence(before, maxLength)
    // Si rien après le marqueur, on évite un contenu vide — le texte avant sert aux deux.
    return { description, content: after || before }
  }

  // Pas de marqueur — description = résumé auto, content = texte intégral.
  return { description: truncateAtSentence(fullText, maxLength), content: fullText }
}

// Reconstitue le texte unique (description + --- + contenu) à partir des 2 champs enregistrés
const joinDescriptionContent = (description, content) => (
  content && content !== description
    ? `${description || ''}${CUT_MARKER}${content}`
    : (description || content || '')
)

// Longueur du passage avant le repère --- (null s'il n'y a pas de repère)
const introLengthOf = (text) => {
  const index = text.indexOf(CUT_MARKER)
  return index !== -1 ? text.slice(0, index).trim().length : null
}

const EMPTY_FORM = {
  title: '',
  descriptionRaw: '', // textarea unique — scindé en description/content à l'enregistrement
  countries: [],
  odds: [],
  photos: [], // [{ file_url, label, is_hero }] — 1ère = hero, le reste = galerie
  rattachement: null, // FRANCE | SUISSE | COMMUN — mise en avant auprès des financeurs (172D)
  // Version anglaise (tâche 135) : même découpage par --- que le texte français
  title_en: '',
  descriptionRaw_en: '',
}

// Champs du bloc « Version anglaise »
const ENGLISH_FIELDS = [
  { name: 'title_en', source: 'title', label: 'Titre du projet (anglais)' },
  {
    name: 'descriptionRaw_en', source: 'descriptionRaw', label: 'Description du projet (anglais)', multiline: true, rows: 10,
    hint: "Comme pour le français : ajoutez --- après le texte d'introduction (150 caractères maximum).",
  },
]

// Slug technique, jamais affiché — même principe que Lieux/Missions
const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

// Champs anglais envoyés avec le français : vide = le site anglais affiche le texte français
const englishPayload = ({ title_en, descriptionRaw_en }) => {
  if (!descriptionRaw_en.trim()) return { title_en, description_en: '', content_en: '' }
  const { description, content } = splitDescriptionContent(descriptionRaw_en)
  return { title_en, description_en: description, content_en: content }
}

function FieldActionFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const {
    formData, setFormData, fieldErrors, setField, handleChange, error, setError, showFormError, failValidation, clearFieldError,
  } = useAdminForm(EMPTY_FORM)
  const [countryInput, setCountryInput] = useState('')
  const [countryNames, setCountryNames] = useState([])
  const [loading, setLoading] = useState(isEditing)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchCountryNames().then(setCountryNames).catch(console.error)
  }, [])

  useEffect(() => {
    if (!isEditing) return

    const load = async () => {
      try {
        const action = await fetchAdminFieldActionById(id)
        // Reconstitue le textarea unique à partir des 2 champs existants,
        // pour que le marqueur --- soit de nouveau modifiable ensemble.
        const descriptionRaw = joinDescriptionContent(action.description, action.content)

        const photos = [
          ...(action.image_url ? [{ file_url: action.image_url, label: '', is_hero: true }] : []),
          ...(action.gallery || []).map(m => ({ file_url: m.file_url, label: m.label || '', label_en: m.label_en || '', is_hero: false })),
        ]

        setFormData({
          title: action.title || '',
          descriptionRaw,
          countries: action.countries.map(c => c.country),
          odds: action.odds.map(o => o.odd_number),
          photos,
          rattachement: action.rattachement,
          title_en: action.title_en || '',
          descriptionRaw_en: joinDescriptionContent(action.description_en, action.content_en),
        })
      } catch (err) {
        console.error('Erreur chargement :', err)
        setError("Impossible de charger ce projet. Rechargez la page ou réessayez plus tard.")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id, isEditing, setFormData, setError])

  const handleAddCountry = () => {
    const value = countryInput.trim()
    if (!value || formData.countries.includes(value)) return
    setFormData(prev => ({ ...prev, countries: [...prev.countries, value] }))
    clearFieldError('countries')
    setCountryInput('')
  }

  const handleRemoveCountry = (country) => {
    setFormData(prev => ({ ...prev, countries: prev.countries.filter(c => c !== country) }))
  }

  const handleToggleOdd = (n) => {
    setFormData(prev => ({
      ...prev,
      odds: prev.odds.includes(n)
        ? prev.odds.filter(o => o !== n)
        : [...prev.odds, n],
    }))
    clearFieldError('odds')
  }

  // Aperçus en direct — H2 dérivé + tags déduits
  const { description: previewH2, content: previewContent } = splitDescriptionContent(formData.descriptionRaw || '')

  // Repère --- trop loin : le texte entre la coupure et le repère serait perdu
  const introLength = introLengthOf(formData.descriptionRaw)
  const isMarkerTooFar = introLength !== null && introLength > H2_MAX_LENGTH
  const introLengthEn = introLengthOf(formData.descriptionRaw_en)
  const isMarkerTooFarEn = introLengthEn !== null && introLengthEn > H2_MAX_LENGTH
  const previewTags = [...new Set(formData.odds.map(n => ODD_TO_CATEGORY_PREVIEW[n]).filter(Boolean))]

  const validate = () => {
    const newErrors = {}
    if (!formData.title.trim())          newErrors.title = "Le titre est obligatoire."
    if (!formData.descriptionRaw.trim()) newErrors.descriptionRaw = "La description est obligatoire."
    else if (isMarkerTooFar) newErrors.descriptionRaw = `Le passage avant --- dépasse ${H2_MAX_LENGTH} caractères : placez le repère plus tôt.`
    if (formData.odds.length === 0)      newErrors.odds = "Sélectionnez au moins un ODD."
    if (formData.countries.length === 0) newErrors.countries = "Ajoutez au moins un pays : choisissez-le dans la liste, puis cliquez sur « Ajouter »."
    if (!formData.rattachement) newErrors.rattachement = "Cochez au moins un pays : France, Suisse ou les deux."
    if (formData.photos.length > 0 && !formData.photos.some(p => p.is_hero)) {
      newErrors.photos = "Sélectionnez une photo principale."
    }
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      failValidation(validationErrors)
      return
    }
    // Version anglaise : même règle que le français, sinon une partie du texte serait perdue
    if (isMarkerTooFarEn) {
      showFormError(`Version anglaise : le passage avant --- fait ${introLengthEn} caractères (maximum ${H2_MAX_LENGTH}). Placez le repère plus tôt.`)
      return
    }

    setSubmitting(true)

    try {
      const { description, content } = splitDescriptionContent(formData.descriptionRaw)
      const heroPhoto = formData.photos.find(p => p.is_hero)
      const galleryPhotos = formData.photos.filter(p => !p.is_hero)

      const payload = {
        title: formData.title,
        description,
        content,
        countries: formData.countries,
        odds: formData.odds,
        image_url: heroPhoto ? heroPhoto.file_url : null,
        slug: slugify(formData.title),
        rattachement: formData.rattachement,
        ...englishPayload(formData),
      }

      let actionId

      if (isEditing) {
        await updateFieldAction(Number(id), payload)
        actionId = Number(id)
      } else {
        const created = await createFieldAction(payload)
        actionId = created.id
      }

      const images = galleryPhotos.map(p => ({ file_url: p.file_url, label: p.label || null, label_en: p.label_en || null }))
      await updateFieldActionMedia(actionId, images)

      navigate('/admin/actions-terrain')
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
        onClick={() => navigate('/admin/actions-terrain')}
        className="text-sm text-dash-legend hover:text-dash-action mb-1 flex items-center gap-1"
      >
        ← Retour aux projets réalisés
      </button>
      <h1 className="font-heading font-bold text-2xl text-dash-title mb-8">
        {isEditing ? 'Modifier un projet de terrain' : 'Créer un projet de terrain'}
      </h1>

      <FormErrorBanner message={error} />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">

        <datalist id="country-list">
          {countryNames.map(name => <option key={name} value={name} />)}
        </datalist>

        <FormSection title="Présentation du projet">
          <div className="grid grid-cols-1 gap-4">
            <Field
              label="Titre du projet" name="title" value={formData.title} onChange={handleChange}
              required error={fieldErrors.title}
            />

            {/* ── Pays — champ + datalist + étiquettes retirables ── */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-dash-text">Pays où le projet a été réalisé <span className="text-red-500">*</span></label>
              <p className="text-xs text-dash-legend -mt-0.5">Choisissez le ou les pays dans lesquels ce projet a été réalisé, puis cliquez sur « Ajouter ce pays ».</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  list="country-list"
                  autoComplete="off"
                  value={countryInput}
                  onChange={e => setCountryInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddCountry() } }}
                  placeholder="Sélectionner un pays"
                  className={`border rounded-lg px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 ${
                    fieldErrors.countries ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-dash-action/30'
                  }`}
                />
                <button
                  type="button"
                  onClick={handleAddCountry}
                  className="px-4 py-2 text-sm font-medium border border-dash-action text-dash-action rounded-lg hover:bg-dash-action/10 transition-colors"
                >
                  Ajouter ce pays
                </button>
              </div>
              {formData.countries.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-1">
                  {formData.countries.map(c => (
                    <span key={c} className="flex items-center gap-1 px-3 py-1 bg-dash-action/10 text-dash-action text-sm rounded-full">
                      {c}
                      <button
                        type="button"
                        onClick={() => handleRemoveCountry(c)}
                        className="hover:text-dash-danger"
                        aria-label={`Retirer ${c}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {fieldErrors.countries && <span className="text-xs text-red-500">{fieldErrors.countries}</span>}
            </div>
          </div>

          {/* ── Description unique — scindée en H2 + contenu via --- ── */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-dash-text">
              Description du projet <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-dash-legend -mt-0.5">
              Présentez le projet, ses objectifs et les actions réalisées sur le terrain. Pour choisir le texte d'introduction affiché en haut de la page, ajoutez --- après la partie que vous souhaitez utiliser comme introduction. Le reste du texte apparaîtra à la suite sur la page du projet.
            </p>
            <textarea
              name="descriptionRaw"
              value={formData.descriptionRaw}
              onChange={handleChange}
              rows={10}
              className={`border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 resize-y ${
                fieldErrors.descriptionRaw ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-dash-action/30'
              }`}
            />
            {fieldErrors.descriptionRaw && <span className="text-xs text-red-500">{fieldErrors.descriptionRaw}</span>}
            {formData.descriptionRaw && (
              <div className="mt-1 p-3 bg-gray-50 border border-gray-200 rounded-lg flex flex-col gap-2">
                <div>
                  <p className="text-xs font-medium text-dash-legend mb-1">
                    Aperçu de l'introduction — {previewH2.length}/{H2_MAX_LENGTH} caractères
                  </p>
                  <p className="text-sm text-dash-text italic">{previewH2}</p>
                  {isMarkerTooFar && (
                    <p role="status" className="text-xs text-dash-warning mt-2">
                      ⚠️ Le passage avant <code className="bg-gray-100 px-1 rounded">---</code> fait {introLength} caractères (maximum {H2_MAX_LENGTH}). Placez le repère plus tôt, sinon une partie du texte serait perdue.
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium text-dash-legend mb-1">Aperçu de la suite du contenu</p>
                  <p className="text-sm text-dash-text line-clamp-3">{previewContent}</p>
                </div>
              </div>
            )}
          </div>
        </FormSection>

        <FormSection
          title="Photos du projet"
          description="Sélectionnez la photo principale du projet. Elle sera mise en avant sur le site. Les autres photos seront affichées dans la galerie."
        >
          <AdminFileUpload
            value={formData.photos}
            onChange={(photos) => setField('photos', photos)}
            error={fieldErrors.photos}
            accept="image/*"
            maxFiles={15}
            imageType="gallery"
            showLabel={true}
            showLabelEn={true}
            showHeroSelector={true}
            layout="grid"
          />
          {fieldErrors.photos && <span className="text-xs text-red-500">{fieldErrors.photos}</span>}
        </FormSection>

        <FormSection
          title={<>Objectifs de Développement Durable (ODD) <span className="text-red-500">*</span></>}
          description="Sélectionnez le ou les Objectifs de Développement Durable auxquels ce projet contribue. Les thèmes correspondants seront ajoutés automatiquement sur le site."
        >
          <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 gap-2">
            {ODDS.map(odd => {
              const selected = formData.odds.includes(odd.n)
              return (
                <button
                  type="button"
                  key={odd.n}
                  onClick={() => handleToggleOdd(odd.n)}
                  className={`flex flex-col items-center gap-1 p-1 rounded-lg transition-all ${
                    selected ? 'ring-2 ring-dash-action' : 'opacity-40 hover:opacity-70'
                  }`}
                >
                  <img
                    src={`https://sdgs.un.org/sites/default/files/goals/E_SDG_Icons-${String(odd.n).padStart(2, '0')}.jpg`}
                    alt={`ODD ${odd.n}`}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-md object-cover"
                  />
                  <span className="text-[10px] text-dash-legend text-center leading-tight">{odd.label}</span>
                </button>
              )
            })}
          </div>
          {fieldErrors.odds && <span className="text-xs text-red-500 block mt-2">{fieldErrors.odds}</span>}

          {previewTags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-xs text-dash-legend">Thèmes qui seront affichés :</span>
              {previewTags.map(tag => (
                <span key={tag} className="px-2 py-0.5 bg-dash-action/10 text-dash-action text-xs rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </FormSection>

        {/* ── Pays concerné : mise en avant auprès des financeurs (≠ pays où le projet a été réalisé) ── */}
        <FormSection
          title={<>Pays concerné (financeurs) <span className="text-red-500">*</span></>}
          description="Pour quel pays ce projet est-il mis en avant auprès des financeurs ? Ce n'est pas forcément le pays où il a été réalisé : un puits au Sénégal construit avec des élèves suisses concerne la Suisse. Cochez les deux si le projet concerne la France et la Suisse."
        >
          <RattachementField
            value={formData.rattachement}
            onChange={(value) => setField('rattachement', value)}
            error={fieldErrors.rattachement}
          />
        </FormSection>

        <EnglishVersionSection fields={ENGLISH_FIELDS} values={formData} onChange={handleChange} />

        <FormActionBar
          onCancel={() => navigate('/admin/actions-terrain')}
          submitting={submitting}
          submitLabel={isEditing ? 'Enregistrer les modifications' : 'Ajouter le projet'}
        />

      </form>
    </div>
  )
}

export default FieldActionFormPage