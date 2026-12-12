// ════════════════════════════════════════════════════════════════
// pages/admin/TeamMemberFormPage.jsx
// Création / édition d'un membre de l'équipe
// ════════════════════════════════════════════════════════════════

import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  fetchAdminTeamMemberById, createTeamMember, updateTeamMember,
} from '../../services/api'
import AdminFileUpload from '../../components/admin/AdminFileUpload'
import useAdminForm from '../../hooks/useAdminForm'
import { FormErrorBanner, FormSection, Field, TextareaField, FormActionBar } from '../../components/admin/FormElements'
import EnglishVersionSection from '../../components/admin/EnglishVersionSection'

const EMPTY_FORM = {
  nom: '',
  role: '',
  description: '',
  category: '',
  photo: [], // [{ file_url, label }] — un seul élément max (photo facultative)
  // Version anglaise (tâche 135) — le nom ne se traduit pas
  role_en: '',
  description_en: '',
}

// Champs du bloc « Version anglaise »
const ENGLISH_FIELDS = [
  { name: 'role_en', source: 'role', label: "Rôle dans l'association (anglais)" },
  { name: 'description_en', source: 'description', label: 'Description (anglais)', multiline: true, rows: 4 },
]

// Catégories fixes — valeur enregistrée en base / libellé affiché
const CATEGORIES = [
  { value: 'direction', label: 'Direction' },
  { value: 'bureau', label: 'Membre du bureau' },
  { value: 'ca', label: "Conseil d'administration" },
  { value: 'egalement', label: 'Autre' },
]

function TeamMemberFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const { formData, setFormData, fieldErrors, setField, handleChange, error, setError, showFormError, failValidation } = useAdminForm(EMPTY_FORM)
  const [loading, setLoading] = useState(isEditing)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isEditing) return

    const load = async () => {
      try {
        const member = await fetchAdminTeamMemberById(id)
        setFormData({
          nom: member.nom || '',
          role: member.role || '',
          description: member.description || '',
          category: member.category || '',
          photo: member.avatar_url ? [{ file_url: member.avatar_url, label: '' }] : [],
          role_en: member.role_en || '',
          description_en: member.description_en || '',
        })
      } catch (err) {
        console.error('Erreur chargement :', err)
        setError("Impossible de charger ce membre. Rechargez la page ou réessayez plus tard.")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [id, isEditing, setFormData, setError])

  const validate = () => {
    const newErrors = {}
    if (!formData.nom.trim())  newErrors.nom      = "Le nom est obligatoire."
    if (!formData.role.trim()) newErrors.role     = "Le rôle est obligatoire."
    if (!formData.category)    newErrors.category = "Choisissez une catégorie."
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
      const payload = {
        nom: formData.nom,
        role: formData.role,
        description: formData.description || null,
        category: formData.category,
        avatar_url: formData.photo[0]?.file_url || null,
        role_en: formData.role_en || null,
        description_en: formData.description_en || null,
      }

      if (isEditing) {
        await updateTeamMember(Number(id), payload)
      } else {
        await createTeamMember(payload)
      }

      navigate('/admin/a-propos')
    } catch (err) {
      showFormError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <p className="text-dash-legend text-sm italic p-8">Chargement...</p>

  return (
    <div className="max-w-3xl mx-auto pt-10 pb-24">

      <button
        onClick={() => navigate('/admin/a-propos')}
        className="text-sm text-dash-legend hover:text-dash-action mb-1 flex items-center gap-1"
      >
        ← Retour à l'équipe
      </button>
      <h1 className="font-heading font-bold text-2xl text-dash-title mb-8">
        {isEditing ? 'Modifier le membre' : 'Ajouter un membre'}
      </h1>

      <FormErrorBanner message={error} />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">

        <FormSection title="Photo" description="Facultative — un portrait neutre s'affiche par défaut si absente.">
          <AdminFileUpload
            value={formData.photo}
            onChange={(photo) => setField('photo', photo)}
            accept="image/*"
            maxFiles={1}
            imageType="avatar"
            showLabel={false}
          />
        </FormSection>

        <FormSection title="Informations">
          <Field
            label="Nom / prénom" name="nom" value={formData.nom} onChange={handleChange}
            required error={fieldErrors.nom}
          />
          <Field
            label="Rôle dans l'association" name="role" value={formData.role} onChange={handleChange}
            required error={fieldErrors.role}
          />
          <TextareaField
            label="Description (facultatif)" name="description"
            value={formData.description} onChange={handleChange}
            rows={4}
          />
        </FormSection>

        <FormSection title={<>Catégorie <span className="text-red-500">*</span></>}>
          <div className="flex flex-col gap-2">
            {CATEGORIES.map(cat => (
              <label key={cat.value} className="flex items-center gap-2 text-sm text-dash-text cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  value={cat.value}
                  checked={formData.category === cat.value}
                  onChange={handleChange}
                  className="w-4 h-4 accent-dash-action"
                />
                {cat.label}
              </label>
            ))}
          </div>
          {fieldErrors.category && <span className="text-xs text-red-500">{fieldErrors.category}</span>}
        </FormSection>

        <EnglishVersionSection fields={ENGLISH_FIELDS} values={formData} onChange={handleChange} />

        <FormActionBar
          onCancel={() => navigate('/admin/a-propos')}
          submitting={submitting}
          submitLabel={isEditing ? 'Enregistrer' : 'Créer le membre'}
        />

      </form>
    </div>
  )
}

export default TeamMemberFormPage