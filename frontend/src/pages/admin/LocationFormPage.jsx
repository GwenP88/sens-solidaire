// ════════════════════════════════════════════════════════════════
// LocationFormPage.jsx
// Création / édition d'un lieu partenaire
// Photo principale (radio parmi la galerie) + galerie + missions associées
// La partie "ajouter/modifier une délégation" sera ajoutée à l'étape suivante.
// ════════════════════════════════════════════════════════════════

import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  fetchAdminLocationById, createLocation, updateLocation, updateLocationMedia,
  fetchAdminMissions, fetchCountryNames, createDelegation, updateDelegation,
} from '../../services/api'
import AdminFileUpload from '../../components/admin/AdminFileUpload'
import useAdminForm from '../../hooks/useAdminForm'
import { FormErrorBanner, FormSection, Field, TextareaField, FormActionBar } from '../../components/admin/FormElements'
import EnglishVersionSection from '../../components/admin/EnglishVersionSection'

const EMPTY_FORM = {
  name: '',
  country: '',
  description: '',
  mission_ss: '', // "mission de Sens Solidaires" — facultatif
  map_url: '',
  website_url: '',
  photos: [], // [{ file_url, label, label_en, is_hero }] — label_en de la photo principale = image_alt_en
  mission_ids: [],
  // Version anglaise (tâche 135)
  description_en: '',
  mission_ss_en: '',
}

// Champs du bloc « Version anglaise » (les légendes anglaises se saisissent sous chaque photo)
const ENGLISH_FIELDS = [
  { name: 'description_en', source: 'description', label: 'Présentation du lieu partenaire (anglais)', multiline: true, rows: 5 },
  { name: 'mission_ss_en', source: 'mission_ss', label: 'Actions de Sens Solidaires sur place (anglais)', multiline: true, rows: 4 },
]

// Slug technique, jamais affiché — même principe que pour les cartes pays Service Civique
const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

function LocationFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const { formData, setFormData, fieldErrors, setField, handleChange, error, setError, showFormError, failValidation } = useAdminForm(EMPTY_FORM)
  const [allMissions, setAllMissions] = useState([])
  const [loading, setLoading] = useState(isEditing)
  const [countryNames, setCountryNames] = useState([])
  const [showDelegationPanel, setShowDelegationPanel] = useState(false)
  const [delegationId, setDelegationId] = useState(null)
  const [delegationPhoto, setDelegationPhoto] = useState([])
  const [delegationContacts, setDelegationContacts] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Charge toutes les missions (tous types) pour les cases à cocher
  useEffect(() => {
    fetchAdminMissions()
      .then(data => setAllMissions(data.filter(m => !m.slug.startsWith('ancre-'))))
      .catch(console.error)
  }, [])

  useEffect(() => {
    fetchCountryNames().then(setCountryNames).catch(console.error)
  }, [])

  useEffect(() => {
    if (!isEditing) return

    const load = async () => {
      try {
        const location = await fetchAdminLocationById(id)

        const photos = [
          ...(location.image_url ? [{ file_url: location.image_url, label: location.image_alt || '', label_en: location.image_alt_en || '', is_hero: true }] : []),
          ...(location.gallery || []).map(m => ({ file_url: m.file_url, label: m.label || '', label_en: m.label_en || '', is_hero: false })),
        ]

        if (location.delegation) {
          setDelegationId(location.delegation.id)
          setDelegationPhoto(location.delegation.image_url ? [{ file_url: location.delegation.image_url, label: '' }] : [])
          setDelegationContacts(location.delegation.contacts || '')
        }

        setFormData({
          name: location.name || '',
          country: location.country || '',
          description: location.description || '',
          mission_ss: location.mission_ss || '',
          map_url: location.map_url || '',
          website_url: location.website_url || '',
          photos,
          mission_ids: (location.missions || []).map(m => m.id),
          description_en: location.description_en || '',
          mission_ss_en: location.mission_ss_en || '',
        })
      } catch (err) {
        console.error('Erreur chargement :', err)
        setError("Impossible de charger ce lieu. Rechargez la page ou réessayez plus tard.")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id, isEditing, setFormData, setError])

  const handleMissionToggle = (missionId) => {
    setFormData(prev => ({
      ...prev,
      mission_ids: prev.mission_ids.includes(missionId)
        ? prev.mission_ids.filter(id => id !== missionId)
        : [...prev.mission_ids, missionId],
    }))
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.name.trim())        newErrors.name = "Le nom du lieu partenaire est obligatoire."
    if (!formData.country.trim())     newErrors.country = "Le pays est obligatoire."
    if (!formData.description.trim()) newErrors.description = "La présentation du lieu partenaire est obligatoire."
    if (formData.photos.length < 1)   newErrors.photos = "Au moins une photo est obligatoire."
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

    setSubmitting(true)

    try {
      // Délégation — créée/modifiée AVANT le lieu, pour avoir son id à rattacher
      let finalDelegationId = delegationId
      if (showDelegationPanel) {
        const delegationPayload = {
          pays: formData.country,
          lieu: `Délégation nationale — ${formData.country}`,
          image_url: delegationPhoto[0]?.file_url || '',
          contacts: delegationContacts,
        }
        if (delegationId) {
          await updateDelegation(delegationId, delegationPayload)
        } else {
          const created = await createDelegation(delegationPayload)
          finalDelegationId = created.id
        }
      }

      const heroPhoto = formData.photos.find(p => p.is_hero)
      const galleryPhotos = formData.photos.filter(p => !p.is_hero)

      const payload = {
        name: formData.name,
        country: formData.country,
        description: formData.description,
        mission_ss: formData.mission_ss,
        map_url: formData.map_url,
        website_url: formData.website_url,
        image_url: heroPhoto.file_url,
        image_alt: heroPhoto.label || null,
        image_alt_en: heroPhoto.label_en || null,
        description_en: formData.description_en,
        mission_ss_en: formData.mission_ss_en,
        mission_ids: formData.mission_ids,
        delegation_id: finalDelegationId,
        slug: `${slugify(formData.name)}-${slugify(formData.country)}`,
      }

      let locationId

      if (isEditing) {
        await updateLocation(Number(id), payload)
        locationId = Number(id)
      } else {
        const created = await createLocation(payload)
        locationId = created.id
      }

      const images = galleryPhotos.map(p => ({ file_url: p.file_url, label: p.label || null, label_en: p.label_en || null }))
      await updateLocationMedia(locationId, images)

      navigate('/admin/lieux')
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
        onClick={() => navigate('/admin/lieux')}
        className="text-sm text-dash-legend hover:text-dash-action mb-1 flex items-center gap-1"
      >
        ← Retour aux lieux
      </button>

      <h1 className="font-heading font-bold text-2xl text-dash-title mb-8">
        {isEditing ? 'Modifier le lieu' : 'Ajouter un lieu'}
      </h1>

      <FormErrorBanner message={error} />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">

        <datalist id="country-list">
          {countryNames.map(name => <option key={name} value={name} />)}
        </datalist>

        <FormSection
          title="Informations"
          description="Présentez le lieu ou la structure partenaire et les actions menées par Sens Solidaires sur place."
        >
          <Field
            label="Nom du lieu partenaire"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            error={fieldErrors.name}
            hint="Indiquez le nom du lieu, de l'association ou de la structure partenaire."
          />

          <Field
            label="Pays"
            name="country"
            value={formData.country}
            onChange={handleChange}
            required
            error={fieldErrors.country}
            list="country-list"
            autoComplete="off"
          />

          <TextareaField
            label="Présentation du lieu partenaire"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={5}
            required
            error={fieldErrors.description}
            hint="Présentez la structure partenaire, son rôle, ses activités et son environnement."
          />

          <TextareaField
            label="Actions de Sens Solidaires sur place (facultatif)"
            name="mission_ss"
            value={formData.mission_ss}
            onChange={handleChange}
            rows={4}
            hint="Décrivez les actions réalisées sur place par Sens Solidaires et ses volontaires."
          />
        </FormSection>

        <FormSection
          title={<>Photos <span className="text-red-500">*</span></>}
          description="Ajoutez les photos du lieu. Sélectionnez celle qui sera utilisée comme image principale de la fiche ; les autres seront affichées dans la galerie. La légende anglaise de chaque photo est facultative."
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
            allowReorder={false}
          />

          {fieldErrors.photos && (
            <span className="text-xs text-red-500">
              {fieldErrors.photos}
            </span>
          )}
        </FormSection>

        <FormSection
          title="Informations pratiques"
          description="Ajoutez les informations permettant aux visiteurs de localiser le partenaire et d'accéder à son site internet."
        >
          <Field
            label="Localisation Google Maps"
            name="map_url"
            value={formData.map_url}
            onChange={handleChange}
            hint="Recherchez le lieu sur Google Maps, copiez l'URL affichée dans la barre d'adresse de votre navigateur, puis collez-la ici."
          />

          <Field
            label="Site web (facultatif)"
            name="website_url"
            value={formData.website_url}
            onChange={handleChange}
            hint="Collez l'adresse complète du site internet du lieu ou de la structure partenaire."
          />
        </FormSection>

        <FormSection
          title="Missions associées"
          description="Sélectionnez la ou les fiches mission du site auxquelles ce lieu partenaire doit être rattaché."
        >
          <div className="flex flex-col gap-2">
            {allMissions.map(mission => (
              <label
                key={mission.id}
                className="flex items-center gap-2 text-sm text-dash-text cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={formData.mission_ids.includes(mission.id)}
                  onChange={() => handleMissionToggle(mission.id)}
                  className="w-4 h-4 accent-dash-action"
                />

                {mission.title}
                <span className="text-dash-legend">
                  ({mission.country})
                </span>
              </label>
            ))}
          </div>
        </FormSection>

        <FormSection
          title="Référents sur place"
          description="Ajoutez les informations des personnes référentes sur place qui accompagnent les actions et assurent le lien avec Sens Solidaires."
        >
          <button
            type="button"
            onClick={() => setShowDelegationPanel(prev => !prev)}
            className="self-start px-4 py-2 text-sm font-medium border border-dash-action text-dash-action rounded-lg hover:bg-dash-action/10 transition-colors"
          >
            {showDelegationPanel
              ? 'Fermer'
              : delegationId ? 'Modifier les référents' : 'Ajouter des référents'}
          </button>

          {showDelegationPanel && (
            <div className="flex flex-col gap-4 mt-4 p-4 border border-gray-200 rounded-lg">

              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-dash-text">
                  Photo des référents
                </label>

                <p className="text-xs text-dash-legend">
                  Ajoutez une photo des personnes référentes sur place (facultatif).
                </p>

                <AdminFileUpload
                  value={delegationPhoto}
                  onChange={setDelegationPhoto}
                  accept="image/*"
                  maxFiles={1}
                  imageType="card"
                  showLabel={false}
                />
              </div>

              <TextareaField
                label="Description"
                hint="Indiquez les noms/prénoms des personnes présentes."
                name="delegation_contacts"
                value={delegationContacts}
                onChange={e => setDelegationContacts(e.target.value)}
                rows={3}
                clearable
              />

            </div>
          )}
        </FormSection>

        <EnglishVersionSection fields={ENGLISH_FIELDS} values={formData} onChange={handleChange} />

        <FormActionBar
          onCancel={() => navigate('/admin/lieux')}
          submitting={submitting}
          submitLabel={isEditing ? 'Enregistrer' : 'Créer le lieu'}
        />

      </form>
    </div>
  )
}

export default LocationFormPage