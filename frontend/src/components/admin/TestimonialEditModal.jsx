// TestimonialEditModal.jsx
// Modale de création/modification d'un témoignage.
//
// EN MODIFICATION (témoignage soumis par un volontaire) : seuls la mission
// et la langue du témoignage sont modifiables — nom, témoignage, date et
// photo appartiennent au volontaire, affichés en lecture seule.
// Langue (tâche 135) : un témoignage n'est jamais traduit, on indique seulement sa langue d'origine.
//
// EN CRÉATION (la cliente ajoute elle-même, ex: extrait d'un rapport de
// mission) : tous les champs sont saisissables, y compris la date
// (année + mois, saisie manuelle puisqu'il n'y a pas de soumission
// automatique) et la photo (facultative).

import { useState, useEffect } from 'react'
import { createAdminTestimonial, updateTestimonial, fetchMissions } from '../../services/api'
import AdminFileUpload from './AdminFileUpload'
import DashboardModal from './DashboardModal'
import { Field, TextareaField } from './FormElements'

const TYPE_TO_API = {
  individuel: 'volontariat_individuel',
  service_civique: 'service_civique',
}

const API_TO_TYPE = {
  volontariat_individuel: 'individuel',
  service_civique: 'service_civique',
}

// Langue d'origine du témoignage (colonne `language`, français par défaut)
const LANGUAGES = [
  { value: 'fr', label: 'Français' },
  { value: 'en', label: 'Anglais' },
]

const MONTHS = [
  { value: 1, label: 'Janvier' }, { value: 2, label: 'Février' }, { value: 3, label: 'Mars' },
  { value: 4, label: 'Avril' }, { value: 5, label: 'Mai' }, { value: 6, label: 'Juin' },
  { value: 7, label: 'Juillet' }, { value: 8, label: 'Août' }, { value: 9, label: 'Septembre' },
  { value: 10, label: 'Octobre' }, { value: 11, label: 'Novembre' }, { value: 12, label: 'Décembre' },
]

function TestimonialEditModal({ testimonial, onClose, onSaved }) {
  const isEditing = Boolean(testimonial)

  // ── Champs toujours modifiables (édition ET création) ──
  const [type, setType] = useState(
    testimonial?.type || API_TO_TYPE[testimonial?.mission?.type] || testimonial?.mission?.type || '')
  const [missionId, setMissionId] = useState(testimonial?.mission_id ? String(testimonial.mission_id) : '')
  const [destinations, setDestinations] = useState([])
  const [language, setLanguage] = useState(testimonial?.language === 'en' ? 'en' : 'fr')

  // ── Champs modifiables UNIQUEMENT en création ──
  const [authorName, setAuthorName] = useState(testimonial?.author_name || '')
  const [content, setContent] = useState(testimonial?.content || '')
  const [annee, setAnnee] = useState(testimonial?.annee?.toString() || '')
  const [mois, setMois] = useState(testimonial?.mois?.toString() || '')
  const [photo, setPhoto] = useState(
    testimonial?.avatar_url ? [{ file_url: testimonial.avatar_url, label: '' }] : []
  )

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})

  const needsDestination = type === 'individuel' || type === 'service_civique'

  useEffect(() => {
    if (!needsDestination) return
    fetchMissions({ type: TYPE_TO_API[type] })
      .then(setDestinations)
      .catch(console.error)
  }, [type])

  // Retire l'erreur d'un champ dès que la cliente le modifie
  const clearError = (name) => {
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: null }))
  }

    // Même principe que les formulaires pleine page : une erreur par champ
  const validate = () => {
    const newErrors = {}
    if (!isEditing) {
      if (!authorName.trim()) newErrors.authorName = "Le nom du volontaire est obligatoire."
      if (!content.trim())    newErrors.content = "Le témoignage est obligatoire."
      if (!type)              newErrors.type = "Choisissez un type de mission."
    }
    if (needsDestination && !missionId) newErrors.missionId = "Choisissez le pays de la mission."
    return newErrors
  }

  const handleSave = async () => {
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      if (isEditing) {
        // Seuls mission_id et la langue sont envoyés — tout le reste
        // (nom, témoignage, date, photo) reste celui du volontaire.
        await updateTestimonial(testimonial.id, {
          mission_id: needsDestination ? Number(missionId) : null,
          language,
        })
      } else {
        await createAdminTestimonial({
          author_name: authorName,
          content,
          mission_id: needsDestination ? Number(missionId) : null,
          annee: annee ? Number(annee) : null,
          mois: mois ? Number(mois) : null,
          type,
          avatar_url: photo[0]?.file_url || null,
          language,
        })
      }
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <DashboardModal title={isEditing ? 'Modifier le témoignage' : 'Ajouter un témoignage'} maxWidth="max-w-lg">

      {error && (
        <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
          {error}
        </div>
      )}

      {isEditing ? (
      <>
        <p className="text-xs text-dash-legend">
          Ce témoignage a été envoyé par un volontaire. Les informations ci-dessous
          correspondent à sa contribution et ne peuvent pas être modifiées.
        </p>

        <div className="flex flex-col gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div>
            <span className="text-xs text-dash-legend">Nom</span>
            <p className="text-sm text-dash-text">{testimonial.author_name}</p>
          </div>
          <div>
            <span className="text-xs text-dash-legend">Témoignage</span>
            <p className="text-sm text-dash-text italic">{testimonial.content}</p>
          </div>
          {(testimonial.annee || testimonial.mois) && (
            <div>
              <span className="text-xs text-dash-legend">Date</span>
              <p className="text-sm text-dash-text">
                {testimonial.mois ? MONTHS.find(m => m.value === testimonial.mois)?.label : ''} {testimonial.annee}
              </p>
            </div>
          )}
          {testimonial.avatar_url && (
            <img src={testimonial.avatar_url} alt={testimonial.author_name} className="w-16 h-16 rounded-full object-cover" />
          )}
        </div>
      </>
      ) : (
        // ── Modifiable — création uniquement ──
        <>
          <Field
            label="Nom du volontaire"
            name="author_name"
            value={authorName}
            onChange={e => { setAuthorName(e.target.value); clearError('authorName') }}
            required
            error={fieldErrors.authorName}
          />
          <TextareaField
            label={`Témoignage — ${content.length}/280 caractères`}
            value={content}
            onChange={e => { setContent(e.target.value.slice(0, 280)); clearError('content') }}
            rows={4}
            clearable
            required
            error={fieldErrors.content}
            hint="Saisissez le témoignage tel qu'il doit apparaître sur le site."
          />
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex flex-col gap-1 flex-1">
              <label className="text-sm font-medium text-dash-text">Mois de la mission (facultatif)</label>
              <select
                value={mois}
                onChange={e => setMois(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-dash-action/30"
              >
                <option value="">—</option>
                {MONTHS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
            <Field
              label="Année de la mission (facultatif)" name="annee" value={annee}
              onChange={e => setAnnee(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-dash-text">Photo (facultatif)</label>
            <p className="text-xs text-dash-legend">
              Ajoutez une photo du volontaire. Sans photo, l’avatar par défaut sera utilisé.
            </p>
            <AdminFileUpload
              value={photo}
              onChange={setPhoto}
              accept="image/*"
              maxFiles={1}
              imageType="avatar"
              showLabel={false}
            />
          </div>
        </>
      )}

      {/* ── Langue d'origine — toujours modifiable (le témoignage n'est jamais traduit) ── */}
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-medium text-dash-text mb-1">Langue du témoignage</legend>
        <p className="text-xs text-dash-legend">
          Langue dans laquelle le témoignage a été écrit. Il s'affiche tel quel sur le site français et sur le site anglais.
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2 py-1">
          {LANGUAGES.map(lang => (
            <label key={lang.value} className="flex items-center gap-2 text-sm text-dash-text cursor-pointer">
              <input
                type="radio"
                name="testimonial-language"
                value={lang.value}
                checked={language === lang.value}
                onChange={() => setLanguage(lang.value)}
                className="w-4 h-4 accent-dash-action"
              />
              {lang.label}
            </label>
          ))}
        </div>
      </fieldset>

      {/* ── Mission — toujours modifiable ── */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-dash-text">
          Type de mission {!isEditing && <span className="text-red-500">*</span>}
        </label>
        <select
          value={type}
          onChange={e => { setType(e.target.value); setMissionId(''); clearError('type'); clearError('missionId') }}
          className={`border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
            fieldErrors.type ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-dash-action/30'
          }`}
        >
          <option value="">Sélectionnez un type</option>
          <option value="individuel">Volontariat individuel</option>
          <option value="service_civique">Service civique</option>
          <option value="groupe_jeunes">Groupe jeune</option>
          <option value="conge_solidaire">Congé solidaire</option>
        </select>
        {fieldErrors.type && <span className="text-xs text-red-500">{fieldErrors.type}</span>}
      </div>

      {needsDestination && (
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-dash-text">
            Destination <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-dash-legend">
            Sélectionnez le pays dans lequel la mission a été réalisée.
          </p>
          <select
            value={missionId}
            onChange={e => { setMissionId(e.target.value); clearError('missionId') }}
            className={`border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
              fieldErrors.missionId ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:ring-dash-action/30'
            }`}
          >
            <option value="">Sélectionnez une destination</option>
            {destinations.map(m => (
              <option key={m.id} value={m.id}>{m.country}</option>
            ))}
          </select>
          {fieldErrors.missionId && <span className="text-xs text-red-500">{fieldErrors.missionId}</span>}
        </div>
      )}

      <div className="flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm text-dash-legend hover:bg-gray-100 rounded-lg"
        >
          Annuler
        </button>
        <button
          onClick={handleSave}
          disabled={submitting}
          className="px-4 py-2 text-sm text-white bg-dash-action rounded-lg hover:bg-dash-action/90 disabled:opacity-50"
        >
          {submitting ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>

    </DashboardModal>
  )
}

export default TestimonialEditModal